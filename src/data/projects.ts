/**
 * PROJETS BAYONDY — données éditoriales.
 *
 * Règle : uniquement de vrais projets, jamais de projets fictifs.
 * Tant que le tableau est vide, la section affiche l'état élégant
 * « Projets en préparation ».
 *
 * Pour ajouter un projet plus tard, pousser un objet Project ici :
 *
 * export const projects: Project[] = [
 *   {
 *     id: "akademi",
 *     year: "2025",
 *     status: "live",              // "live" | "building" | "planned"
 *     links: [{ label: "Visiter", href: "https://bayondy.vercel.app", external: true }],
 *   },
 * ];
 *
 * Les textes (titre, description) vivent dans une structure i18n analogue
 * aux topics (translations/<locale>.ts -> projectsItems).
 */
export type ProjectStatus = "live" | "building" | "planned";

export interface ProjectLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface Project {
  id: string;
  number: string;
  year: string;
  status: ProjectStatus;
  tags: string[];
  links: ProjectLink[];
}

export const projects: Project[] = [];
