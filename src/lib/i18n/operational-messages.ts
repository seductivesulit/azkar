// Explicit locale coverage for generated operational messages; preserve user-supplied suffixes.
const entries: [string, string, string][] = [
  [
    "A committee meeting is scheduled within the next 90 days",
    "Une réunion du comité est prévue dans les 90 prochains jours",
    "Mesyuarat jawatankuasa dijadualkan dalam tempoh 90 hari akan datang",
  ],
  [
    "The document is past its validity or retention date",
    "Le document a dépassé sa date de validité ou de rétention",
    "Dokumen telah melepasi tarikh sah atau tempoh penyimpanan",
  ],
  [
    "No internal Halal audit recorded — required by MHMS",
    "Audit interne halal non enregistré — requis par MHMS",
    "Audit halal dalaman belum direkodkan — diperlukan oleh MHMS",
  ],
  [
    "Halal policy not yet active — required by MHMS",
    "Politique Halal non encore active — requise par MHMS",
    "Polisi halal belum aktif — diperlukan oleh MHMS",
  ],
  [
    "HAS manual not yet approved — required by MHMS",
    "Manuel HAS non encore approuvé — requis par MHMS",
    "Manual HAS belum diluluskan — diperlukan oleh MHMS",
  ],
  [
    "The Halal policy must be signed and communicated",
    "La politique Halal doit être signée et diffusée",
    "Polisi halal mesti ditandatangani dan disampaikan",
  ],
  [
    "The corrective action is past its due date",
    "L'action corrective dépasse sa date d'échéance",
    "Tindakan pembetulan telah melepasi tarikh akhir",
  ],
  [
    "A supplier is awaiting Halal approval",
    "Un fournisseur attend une approbation halal",
    "Pembekal sedang menunggu kelulusan halal",
  ],
  [
    "The document is past its validity date",
    "Le document a dépassé sa date de validité",
    "Dokumen telah melepasi tarikh sah",
  ],
  [
    "A non-conformity has been assigned to you",
    "Une non-conformité vous a été assignée",
    "Ketidakakuran telah ditugaskan kepada anda",
  ],
  [
    "Supplier pending approval",
    "Fournisseur en attente d'approbation",
    "Pembekal menunggu kelulusan",
  ],
  [
    "The HAS manual must be approved",
    "Le manuel HAS doit être approuvé",
    "Manual HAS mesti diluluskan",
  ],
  [
    "Halal certificate expiring soon",
    "Certificat Halal bientôt expiré",
    "Sijil halal akan tamat tempoh",
  ],
  [
    "The certificate expires soon",
    "Le certificat expire bientôt",
    "Sijil akan tamat tempoh tidak lama lagi",
  ],
  ["Add a Halal certificate", "Ajouter un certificat Halal", "Tambah sijil halal"],
  ["Insufficient JKHD meetings", "Réunions JKHD insuffisantes", "Mesyuarat JKHD tidak mencukupi"],
  ["Halal policy not activated", "Politique Halal non activée", "Polisi halal belum diaktifkan"],
  ["Activate the Halal policy", "Activer la politique Halal", "Aktifkan polisi halal"],
  ["Annual HAS review required", "Revue HAS annuelle requise", "Semakan HAS tahunan diperlukan"],
  ["No HAS review conducted", "Aucune revue HAS effectuée", "Semakan HAS belum dijalankan"],
  ["Schedule the internal audit", "Planifier l'audit interne", "Jadualkan audit dalaman"],
  ["HAS manual not approved", "Manuel HAS non approuvé", "Manual HAS belum diluluskan"],
  ["meetings this year", "réunions cette année", "mesyuarat tahun ini"],
  ["Upcoming JKHD meeting", "Réunion JKHD à venir", "Mesyuarat JKHD akan datang"],
  ["Create the HAS manual", "Créer le manuel HAS", "Sediakan manual HAS"],
  ["Address NCRs", "Traiter les NCR", "Tangani NCR"],
  ["Expired document", "Document expiré", "Dokumen tamat tempoh"],
  ["Overdue NCR", "NCR en retard", "NCR lewat"],
  ["Assigned NCR", "NCR assignée", "NCR ditugaskan"],
];
const dynamic: [RegExp, (m: RegExpMatchArray, locale: "en" | "ms" | "fr") => string][] = [
  [
    /^(\d+)\/2 meetings this year(.*)$/,
    (m, l) =>
      m[1] +
      "/2 " +
      { en: "meetings this year", ms: "mesyuarat tahun ini", fr: "réunions cette année" }[l] +
      m[2],
  ],
  [
    /^(-?\d+) day\(s\) until expiry$/,
    (m, l) =>
      l === "ms"
        ? m[1] + " hari sehingga tamat tempoh"
        : l === "fr"
          ? "Expiration dans " + m[1] + " jour(s)"
          : m[0],
  ],
  [
    /^(\d+) open blocking NCR\(s\)$/,
    (m, l) =>
      l === "ms"
        ? m[1] + " NCR penghalang masih terbuka"
        : l === "fr"
          ? m[1] + " NCR bloquant(s) ouvert(s)"
          : m[0],
  ],
];
export function operationalMessage(value: string, locale: "en" | "ms" | "fr"): string | undefined {
  for (const [re, format] of dynamic) {
    const m = value.match(re);
    if (m) return format(m, locale);
  }
  for (const row of entries) {
    for (const key of [row[0], row[1]]) {
      if (
        value === key ||
        value.startsWith(key + ": ") ||
        value.startsWith(key + " : ") ||
        value.startsWith(key + " (") ||
        value === key + "."
      ) {
        return row[locale === "en" ? 0 : locale === "fr" ? 1 : 2] + value.slice(key.length);
      }
    }
  }
  return undefined;
}
