"""Copy an existing AZKAR SQLite database into an empty, migrated destination.

Source is opened read-only. No credentials or record contents are logged.
Requires Python 3.10+ and a destination already initialized with db:migrate.
Never overwrite an existing dataset. An upgrade failure leaves source untouched.
"""
import argparse
import json
import sqlite3
from pathlib import Path
from datetime import datetime, timezone


def quoted(value):
    return '"' + value.replace('"', '""') + '"'


def tables(db):
    return {
        name for (name,) in db.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
        )
    }


def columns(db, table):
    return [row[1] for row in db.execute("PRAGMA table_info(" + quoted(table) + ")")]


def count(db, table):
    return db.execute("SELECT COUNT(*) FROM " + quoted(table)).fetchone()[0]


def integrity(db):
    if db.execute("PRAGMA integrity_check").fetchall() != [("ok",)]:
        raise RuntimeError("Database integrity check failed")


def migrate(source, destination):
    source, destination = Path(source).resolve(), Path(destination).resolve()
    if source == destination or not source.is_file() or not destination.is_file():
        raise ValueError("Source and migrated empty destination must be distinct existing files")
    # The previous auth table names are migration aliases only.
    renames = {"TqyidCredential": "AzkarCredential", "TqyidRefreshSession": "AzkarRefreshSession"}
    old = sqlite3.connect(source.as_uri() + "?mode=ro", uri=True)
    new = sqlite3.connect(destination.as_uri() + "?mode=rw", uri=True)
    try:
        old.execute("BEGIN")
        integrity(old)
        integrity(new)
        src = tables(old) - {"_prisma_migrations"}
        dst = tables(new) - {"_prisma_migrations"}
        if "_prisma_migrations" not in tables(new):
            raise RuntimeError("Run Prisma migrate deploy on the destination first")
        if any(count(new, table) for table in dst):
            raise RuntimeError("Destination must contain no application rows")
        if len({renames.get(t, t) for t in src}) != len(src):
            raise RuntimeError("Duplicate source table mappings")
        missing = {renames.get(t, t) for t in src} - dst
        if missing:
            raise RuntimeError("Unmapped source tables: " + ", ".join(sorted(missing)))
        new.execute("PRAGMA foreign_keys=OFF")
        new.execute("BEGIN IMMEDIATE")
        rows = 0
        changed_emails = 0
        revoked = 0
        for table in sorted(src):
            target = renames.get(table, table)
            fields = columns(old, table)
            target_fields = columns(new, target)
            if set(fields) - set(target_fields):
                raise RuntimeError("Unmapped columns in " + table)
            field_sql = ",".join(map(quoted, fields))
            placeholders = ",".join("?" for _ in fields)
            insert = "INSERT INTO " + quoted(target) + " (" + field_sql + ") VALUES (" + placeholders + ")"
            cursor = old.execute("SELECT " + field_sql + " FROM " + quoted(table))
            email_indices = [i for i, f in enumerate(fields) if f.lower() == "email" or f.lower().endswith("email")]
            revoke_index = fields.index("revokedAt") if target == "AzkarRefreshSession" and "revokedAt" in fields else None
            while batch := cursor.fetchmany(500):
                transformed = []
                for row in batch:
                    row = list(row)
                    for i in email_indices:
                        v = row[i]
                        if isinstance(v, str) and v.lower().endswith("@demo.taqyid.local"):
                            row[i] = v[:-len("@demo.taqyid.local")] + "@demo.azkar.local"
                            changed_emails += 1
                    if revoke_index is not None and row[revoke_index] is None:
                        row[revoke_index] = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
                        revoked += 1
                    transformed.append(row)
                new.executemany(insert, transformed)
                rows += len(transformed)
            if count(old, table) != count(new, target):
                raise RuntimeError("Record count mismatch in " + table)
        violations = new.execute("PRAGMA foreign_key_check").fetchall()
        if violations:
            bad = sorted({x[0] for x in violations})
            raise RuntimeError("Foreign key violations: " + ", ".join(bad))
        integrity(new)
        new.commit()
        new.execute("PRAGMA foreign_keys=ON")
        print(json.dumps({
            "status": "PASS", "tablesCopied": len(src), "rowsCopied": rows,
            "demoEmailFieldsRenamed": changed_emails, "refreshSessionsRevoked": revoked,
            "foreignKeyViolations": 0, "sourcePreserved": True
        }))
    except Exception:
        new.rollback()
        raise
    finally:
        old.close()
        new.close()


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("source")
    p.add_argument("destination")
    args = p.parse_args()
    migrate(args.source, args.destination)
