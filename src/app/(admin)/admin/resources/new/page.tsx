import { ResourceForm } from "@/components/admin/ResourceForm";
import { PageHeader } from "@/components/admin/ui";

/** /admin/resources/new — création d'une Resource (§7). */
export default function AdminResourceNewPage() {
  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow="Contenu — nouvelle Resource"
        title="Créer une Resource"
        description="Remplissez la fiche, enregistrez en brouillon, vérifiez l'aperçu, puis publiez : la ressource apparaîtra aussitôt sur BAYONDY HUB."
      />
      <ResourceForm mode="create" />
    </div>
  );
}
