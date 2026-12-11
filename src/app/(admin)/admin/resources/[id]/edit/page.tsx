import { ResourceEditView } from "@/components/admin/ResourceEditView";

export default async function AdminResourceDynamicEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ResourceEditView id={id} />;
}
