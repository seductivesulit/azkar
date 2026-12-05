import {requireUser} from "@/lib/auth/guard";
import {can} from "@/lib/domain/rbac";
import {notFound} from "next/navigation";
import {Academy} from "@/components/azkar/academy";
export default async function Page(){const c=await requireUser("/academy");if(!c.organizationId||!can(c.role,"dashboard:view"))notFound();return <Academy/>;}
