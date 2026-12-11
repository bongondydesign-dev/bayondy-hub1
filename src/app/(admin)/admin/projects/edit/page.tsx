"use client";

import { usePathname } from "next/navigation";
import { ProjectEditView } from "@/components/admin/ProjectEditView";

export default function AdminProjectEditPage() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  const id = segments[2] && segments[2] !== "edit" ? segments[2] : "";
  return <ProjectEditView id={id} />;
}
