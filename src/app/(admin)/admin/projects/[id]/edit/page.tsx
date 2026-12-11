import { ProjectEditView } from "@/components/admin/ProjectEditView";

export default async function AdminProjectDynamicEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProjectEditView id={id} />;
}
