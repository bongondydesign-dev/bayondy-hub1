/**
 * Décor global : grille architecturale, halos maîtrisés, grain technique.
 * Purement CSS — aucun coût JavaScript, aucune image bitmap.
 */
export function BackgroundFX() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Grille architecturale, estompée vers les bords */}
      <div className="grid-lines absolute inset-0 [mask-image:radial-gradient(ellipse_85%_65%_at_50%_0%,black_25%,transparent_78%)]" />

      {/* Halo orange très subtil — zone hero */}
      <div className="absolute -top-40 right-[-12%] h-[34rem] w-[34rem] rounded-full bg-brand/[0.07] blur-[130px]" />

      {/* Halo froid de contrepoint */}
      <div className="absolute bottom-[-18%] left-[-10%] h-[30rem] w-[30rem] rounded-full bg-[#2b3a5e]/14 blur-[120px]" />

      {/* Grain */}
      <div className="noise absolute inset-0" />

      {/* Vignettage cinéma */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_120%_90%_at_50%_40%,transparent_55%,rgb(7_8_11/0.5)_100%)]" />
    </div>
  );
}
