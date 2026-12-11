"use client";

import { usePathname } from "next/navigation";
import { ResourceEditView } from "@/components/admin/ResourceEditView";

export default function AdminResourceEditPage() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  const id = segments[2] && segments[2] !== "edit" ? segments[2] : "";
  return <ResourceEditView id={id} />;
}
