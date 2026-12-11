/**
 * Visuel signature du hero — « La Porte » BAYONDY.
 * Un portail vertical en verre fumé : cadre sombre à arête métallique,
 * spine de lumière orange, deux lobes de verre esquissant un « B » abstrait.
 * Matériaux : verre fumé, métal sombre, lumière orange, reflets maîtrisés.
 * 100 % CSS/SVG — Server Component, aucun JavaScript, aucune image bitmap.
 * Animations extrêmement lentes (balayage 13 s, lévitation 12 s, dérive 16 s+),
 * désactivées sous prefers-reduced-motion.
 */
const BOWL =
  "absolute rounded-r-full rounded-l-[6px] border border-ice/[0.11] " +
  "bg-[linear-gradient(135deg,rgb(255_255_255/0.095),rgb(255_255_255/0.02)_62%)] " +
  "shadow-[inset_0_1px_0_rgb(255_255_255/0.14),inset_18px_0_30px_-24px_rgb(255_91_34/0.6),0_18px_44px_-24px_rgb(0_0_0/0.9)] " +
  "backdrop-blur-[2px]";

/** Particules géométriques à l'intérieur du portail — dérive lente. */
const INNER_PARTICLES = [
  { pos: "left-[16%] top-[24%] size-[3px] rounded-full bg-ice/25", dur: "17s", delay: "-6s" },
  { pos: "right-[20%] top-[17%] size-1 rotate-45 border border-brand/50", dur: "21s", delay: "-11s" },
  { pos: "right-[30%] bottom-[32%] h-2.5 w-px bg-ice/20", dur: "16s", delay: "-2s" },
  { pos: "left-[22%] bottom-[26%] size-[5px] rounded-full bg-brand-light/25", dur: "23s", delay: "-14s" },
  { pos: "left-[40%] top-[11%] size-[2px] rounded-full bg-ice/30", dur: "19s", delay: "-9s" },
  { pos: "right-[13%] bottom-[15%] size-[3px] rotate-45 bg-ice/20", dur: "24s", delay: "-5s" },
  { pos: "left-[11%] top-[48%] h-2 w-px bg-brand/35", dur: "18s", delay: "-8s" },
];

export function PortalMark() {
  return (
    <div
      className="relative mx-auto w-full max-w-[330px] sm:max-w-[400px] lg:max-w-[450px]"
      role="img"
      aria-label="Portail BAYONDY — structure de verre fumé et lumière, monogramme B abstrait"
    >
      <div className="portal-float">
        {/* Halo orange lent — ambience derrière la porte (accent discret) */}
        <div className="halo-pulse absolute top-[26%] right-[12%] left-[12%] h-[46%] rounded-full bg-brand/[0.11] blur-[85px]" />

        {/* Arc orbital — géométrie contrastée derrière le cadre rectangulaire */}
        <div
          aria-hidden="true"
          className="absolute -top-[8%] -right-[16%] size-[64%] rounded-full border border-ice/[0.055]"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-[5%] -left-[13%] size-[42%] rounded-full border border-ice/[0.04]"
        />
        {/* Repère orbital */}
        <span
          aria-hidden="true"
          className="absolute top-[3%] right-[6%] size-1.5 rounded-full border border-brand/55 bg-obsidian shadow-[0_0_10px_1px_rgb(255_91_34/0.35)]"
        />

        {/* Feuilles de verre décalées — profondeur atmosphérique */}
        <div
          aria-hidden="true"
          className="absolute inset-[7%] rotate-[3deg] rounded-[3rem] border border-ice/[0.05] bg-white/[0.012]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-[10%] -rotate-[2deg] rounded-[3rem] border border-ice/[0.04] bg-white/[0.014]"
        />

        {/* Cadre principal — la porte */}
        <div className="panel relative aspect-[4/5] overflow-hidden rounded-[3rem]">
          {/* Grille architecturale intérieure, estompée vers les bords */}
          <div className="grid-lines absolute inset-0 opacity-70 [mask-image:radial-gradient(115%_95%_at_50%_50%,black_32%,transparent_86%)]" />
          {/* Éclairage haut gauche */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_8%,rgb(255_255_255/0.055),transparent_55%)]" />
          {/* Lueur interne basse — la porte laisse échapper la lumière */}
          <div className="absolute inset-0 bg-[radial-gradient(62%_40%_at_50%_108%,rgb(255_91_34/0.14),transparent_70%)]" />
          {/* Reflet statique diagonal sur le verre */}
          <div className="absolute inset-0 bg-[linear-gradient(115deg,transparent_40%,rgb(255_255_255/0.03)_46%,rgb(255_255_255/0.008)_52%,transparent_58%)]" />

          {/* Crosshair architectural */}
          <div aria-hidden="true" className="absolute inset-0">
            <div className="absolute top-1/2 left-[7%] h-px w-[86%] bg-ice/[0.04]" />
            <div className="absolute top-[15%] left-1/2 h-[70%] w-px bg-ice/[0.04]" />
          </div>

          {/* Monogramme B — spine de lumière + deux lobes de verre */}
          <div className="absolute inset-0 grid place-items-center">
            <div className="relative h-[56%] w-[54%]">
              {/* Spine : fût de métal sombre, cœur lumineux orange */}
              <div className="absolute top-0 left-0 h-full w-[8.5%] overflow-hidden rounded-full border border-ice/10 bg-[linear-gradient(180deg,rgb(26_30_41),rgb(9_11_15)_62%)] shadow-[0_0_36px_-6px_rgb(255_91_34/0.3)]">
                <div className="absolute inset-y-[6%] inset-x-[34%] rounded-full bg-[linear-gradient(180deg,rgb(255_138_96),rgb(255_91_34)_48%,rgb(224_72_20))] shadow-[0_0_16px_2px_rgb(255_91_34/0.5)]" />
              </div>
              {/* Lobe supérieur */}
              <div className={`${BOWL} top-0 right-[9%] left-[17%] h-[43%]`} />
              {/* Lobe inférieur — plus large, comme dans un vrai B */}
              <div className={`${BOWL} right-0 bottom-0 left-[17%] h-[51%]`} />
            </div>
          </div>

          {/* Balayage lumineux — traverse le verre en 13 s, puis se repose */}
          <div
            aria-hidden="true"
            className="portal-sweep absolute inset-y-[-15%] left-0 w-[36%] bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.05)_45%,transparent)]"
          />

          {/* Particules géométriques internes */}
          {INNER_PARTICLES.map((p) => (
            <span
              key={p.pos}
              aria-hidden="true"
              className={`particle absolute ${p.pos}`}
              style={{ animationDuration: p.dur, animationDelay: p.delay }}
            />
          ))}

          {/* Ticks techniques aux coins */}
          {[
            "top-4 left-4 border-t border-l",
            "top-4 right-4 border-t border-r",
            "bottom-4 left-4 border-b border-l",
            "bottom-4 right-4 border-b border-r",
          ].map((pos) => (
            <span
              key={pos}
              aria-hidden="true"
              className={`absolute size-3 border-brand/45 ${pos}`}
            />
          ))}

          {/* Annotations mono */}
          <span className="absolute top-7 left-10 font-mono text-[0.5625rem] tracking-[0.26em] text-ice/35">
            BND // PORTAL-01
          </span>
          <span className="absolute top-7 right-10 font-mono text-[0.5625rem] tracking-[0.26em] text-brand/75">
            V.1
          </span>
          <span className="absolute bottom-7 left-10 hidden font-mono text-[0.5625rem] tracking-[0.26em] text-ice/35 sm:block">
            18.54° N — 72.34° O
          </span>
          <span className="absolute right-10 bottom-7 font-mono text-[0.5625rem] tracking-[0.26em] text-ice/35">
            EST. AYITI
          </span>
        </div>
      </div>

      {/* Légende technique sous le portail */}
      <p className="absolute -bottom-10 left-1/2 -translate-x-1/2 font-mono text-[0.5625rem] tracking-[0.34em] whitespace-nowrap text-ice/30">
        ECOSYSTEM GATEWAY
      </p>
    </div>
  );
}
