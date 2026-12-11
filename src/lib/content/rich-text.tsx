import type { RichBlock } from "./model";

interface RichTextProps {
  blocks: RichBlock[];
  className?: string;
}

/**
 * Rendu du texte long normalisé (description de fiche).
 *
 * Composant neutre : fonctionne côté serveur (fiches statiques) comme
 * côté client (fiches servies après publication). Le champ `html` est
 * produit par le sérialiseur sûr d'`adapters.ts` — texte échappé,
 * marqueurs contrôlés uniquement.
 */
export function RichText({ blocks, className = "" }: RichTextProps) {
  if (!blocks || blocks.length === 0) return null;

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      {blocks.map((block, index) => {
        switch (block.kind) {
          case "heading":
            return block.level === 3 ? (
              <h3
                key={index}
                dangerouslySetInnerHTML={{ __html: block.html }}
                className="font-display text-[1.125rem] font-semibold tracking-[-0.015em] text-ice/90"
              />
            ) : (
              <h4
                key={index}
                dangerouslySetInnerHTML={{ __html: block.html }}
                className="font-display text-[1rem] font-semibold tracking-[-0.012em] text-ice/85"
              />
            );
          case "quote":
            return (
              <blockquote
                key={index}
                dangerouslySetInnerHTML={{ __html: block.html }}
                className="border-l border-brand/40 pl-5 font-display text-[1rem] leading-[1.75] font-medium text-ice/80"
              />
            );
          case "list":
            return block.ordered ? (
              <ol key={index} className="flex list-decimal flex-col gap-2 pl-5 marker:font-mono marker:text-brand/70 marker:text-[0.75rem]">
                {block.items.map((item, itemIndex) => (
                  <li
                    key={itemIndex}
                    dangerouslySetInnerHTML={{ __html: item }}
                    className="pl-1.5 text-[0.9rem] leading-[1.75] text-ice/65"
                  />
                ))}
              </ol>
            ) : (
              <ul key={index} className="flex list-disc flex-col gap-2 pl-5 marker:text-brand/70">
                {block.items.map((item, itemIndex) => (
                  <li
                    key={itemIndex}
                    dangerouslySetInnerHTML={{ __html: item }}
                    className="pl-1.5 text-[0.9rem] leading-[1.75] text-ice/65"
                  />
                ))}
              </ul>
            );
          case "para":
          default:
            return (
              <p
                key={index}
                dangerouslySetInnerHTML={{ __html: block.html }}
                className="text-[0.9375rem] leading-[1.85] text-ice/65 [&_a]:text-brand-light [&_a]:underline [&_a]:decoration-brand/40 [&_a]:underline-offset-4 [&_a:hover]:decoration-brand [&_code]:rounded [&_code]:border [&_code]:border-ice/10 [&_code]:bg-white/[0.04] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.8rem] [&_code]:text-ice/80 [&_strong]:text-ice/80"
              />
            );
        }
      })}
    </div>
  );
}
