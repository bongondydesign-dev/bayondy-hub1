import { ProjectForm } from "@/components/admin/ProjectForm";
import { PageHeader } from "@/components/admin/ui";

/** /admin/projects/new — création d'un Project (§9). */
export default function AdminProjectNewPage() {
  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow="Contenu — nouveau Project"
        title="Créer un Project"
        description="Présentez une réalisation de l'écosystème : statut, visuels, liens. Publiez quand la fiche est prête."
      />
      <ProjectForm mode="create" />
    </div>
  );
}
