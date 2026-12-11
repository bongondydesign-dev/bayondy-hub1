"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  firestoreErrorMessage,
  getAdminResource,
  type AdminResource,
} from "@/lib/firebase/admin-data";
import { ResourceForm } from "@/components/admin/ResourceForm";
import { PageHeader, Spinner } from "@/components/admin/ui";

function EditShellMessage({
  backHref,
  backLabel,
  title,
  children,
}: {
  backHref: string;
  backLabel: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <h1 className="font-display text-[1.25rem] font-semibold text-ice/85">{title}</h1>
      {children}
      <Link
        href={backHref}
        className="inline-flex items-center gap-2 rounded-lg border border-ice/[0.12] bg-white/[0.03] px-3.5 py-2 text-[0.8125rem] text-ice/85 transition-colors hover:border-ice/[0.22]"
      >
        <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
        {backLabel}
      </Link>
    </div>
  );
}

export function ResourceEditView({ id }: { id: string }) {
  const [resource, setResource] = useState<AdminResource | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">(
    id ? "loading" : "missing",
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    getAdminResource(id)
      .then((doc) => {
        if (cancelled) return;
        if (doc) {
          setResource(doc);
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

  const backHref = "/admin/resources";

  if (!id) {
    return (
      <EditShellMessage
        backHref={backHref}
        backLabel="Retour aux resources"
        title="Fiche introuvable"
      >
        <p className="max-w-md text-[0.875rem] leading-relaxed text-ice/50">
          Cette adresse doit correspondre à une ressource précise :
          <span className="font-mono"> /admin/resources/{"{id}"}/edit</span>.
        </p>
      </EditShellMessage>
    );
  }

  if (state === "loading") {
    return <Spinner label="Lecture de la ressource…" />;
  }

  if (state === "error") {
    return (
      <EditShellMessage
        backHref={backHref}
        backLabel="Retour aux resources"
        title="Impossible de charger la ressource"
      >
        <p className="max-w-md text-[0.875rem] leading-relaxed text-brand-light">{error}</p>
      </EditShellMessage>
    );
  }

  if (state === "missing" || !resource) {
    return (
      <EditShellMessage
        backHref={backHref}
        backLabel="Retour aux resources"
        title="Ressource introuvable"
      >
        <p className="max-w-md text-[0.875rem] leading-relaxed text-ice/50">
          Elle a peut-être été supprimée depuis un autre poste.
        </p>
      </EditShellMessage>
    );
  }

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow={`Contenu — édition · ${resource.id}`}
        title={resource.title}
        description="Toute modification conserve les données existantes ; updatedAt est mis à jour automatiquement à l'enregistrement."
        actions={
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 rounded-lg border border-ice/[0.12] bg-white/[0.03] px-3.5 py-2 text-[0.8125rem] text-ice/85 transition-colors hover:border-ice/[0.22]"
          >
            <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
            Retour
          </Link>
        }
      />
      <ResourceForm mode="edit" initial={resource} resourceId={resource.id} />
    </div>
  );
}
