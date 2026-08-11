// Décor animé en arrière-plan : trois halos "iris" qui dérivent lentement.
// Purement décoratif -> aria-hidden, et figé si l'utilisateur préfère moins
// de mouvement (voir la règle @media (prefers-reduced-motion) dans theme.css).
export default function AmbientBackdrop() {
  return (
    <div className="ambient" aria-hidden="true">
      <span className="ambient__blob ambient__blob--a" />
      <span className="ambient__blob ambient__blob--b" />
      <span className="ambient__blob ambient__blob--c" />
    </div>
  );
}
