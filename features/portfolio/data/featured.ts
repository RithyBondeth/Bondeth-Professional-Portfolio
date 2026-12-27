import type { Project } from "@/features/portfolio/domain";
const order = ["apsara-talent", "askdb", "bondex-notch", "the-ghost-debt"];
export function selectFeatured(projects: Project[]) {
  return order.flatMap((slug) =>
    projects.filter(
      (project) => project.slug === slug && project.visibility === "public",
    ),
  );
}
