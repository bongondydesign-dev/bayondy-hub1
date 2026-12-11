"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  firestoreErrorMessage,
  getAdminProject,
  type AdminProject,
} from "@/lib/firebase/admin-data";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { PageHeader, Spinner } from "@/components/admin/ui";

function EditShellMessage({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <h1 className="font-display text-[1.25rem] font-semibold text-ice/85">{title}</h1>
      {children}
      <Link
        href="/admin/projects"
        className="inline-flex items-center gap-2 rounded-lg border border-ice/[0.12] bg-white/[0.03] px-3.5 py-2 text-[0.8125rem] text-ice/85 transition-colors hover:border-ice/[0.22]"
      >
        <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
        Retour aux projets
      </Link>
    </div>
  );
}

export function ProjectEditView({ id }: { id: string }) {
  const [project, setProject] = useState<AdminProject | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">(
    id ? "loading" : "missing",
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    getAdminProject(id)
      .then((doc) => {
        if (cancelled) return;
        if (doc) {
          setProject(doc);
          setState("ready");
        } else {
          setState("missing");
        }
      })
      .catch((cause) => {
        if (cancelled) return;
        setError(firestoreErrorMessage(cause));
        setState("error");
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (!id) {
    return (
      <EditShellMessage title="Fiche introuvable">
        <p className="max-w-md text-[0.875rem] leading-relaxed text-ice/50">
          Cette adresse doit correspondre à un projet précis :
          <span className="font-mono"> /admin/projects/{"{id}"}/edit</span>.
        </p>
      </EditShellMessage>
    );
  }

  if (state === "loading") {
    return <Spinner label="Lecture du projet…" />;
  }

  if (state === "error") {
    return (
      <EditShellMessage title="Impossible de charger le projet">
        <p className="max-w-md text-[0.875rem] leading-relaxed text-brand-light">{error}</p>
      </EditShellMessage>
    );
  }

  if (state === "missing" || !project) {
    return (
      <EditShellMessage title="Projet introuvable">
        <p className="max-w-md text-[0.875rem] leading-relaxed text-ice/50">
          Il a peut-être été supprimé depuis un autre poste.
        </p>
      </EditShellMessage>
    );
  }

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow={`Contenu — édition · ${project.id}`}
        title={project.title}
        description="Toute modification conserve les données existantes ; updatedAt est mis à jour automatiquement à l'enregistrement."
        actions={
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-2 rounded-lg border border-ice/[0.12] bg-white/[0.03] px-3.5 py-2 text-[0.8125rem] text-ice/85 transition-colors hover:border-ice/[0.22]"
          >
            <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
            Retour
          </Link>
        }
      />
      <ProjectForm mode="edit" initial={project} projectId={project.id} />
    </div>
  );
}
