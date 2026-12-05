import {requireUser} from "@/lib/auth/guard";
import {can} from "@/lib/domain/rbac";
import {notFound} from "next/navigation";
import {PreparationView} from "@/components/preparation/preparation-view";
export default async function Page(){
  const c=await requireUser();
  if(!c.organizationId||!can(c.role,"dashboard:view"))notFound();
  return <PreparationView canExport={can(c.role,"compliance:export")}/>;
}
