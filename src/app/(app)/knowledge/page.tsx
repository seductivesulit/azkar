import {requireUser} from "@/lib/auth/guard";import {can} from "@/lib/domain/rbac";import {notFound} from "next/navigation";import {KnowledgeExplorer} from "@/components/azkar/knowledge-explorer";
export default async function Page(){const c=await requireUser("/knowledge");if(!c.organizationId||!can(c.role,"dashboard:view"))notFound();return <KnowledgeExplorer/>;}
