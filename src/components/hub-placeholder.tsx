/**
 * A themed body for a hub section that is registered and guarded but whose
 * screen is still being built. It is a real page behind the permission system,
 * not a 404: the route, nav and access checks all work; only the content is
 * pending. Keeps the nav honest while the devs fit each section out.
 */
export function HubPlaceholder({
  title,
  intro,
  points,
}: {
  title: string;
  intro: string;
  points: string[];
}) {
  return (
    <div className="hub-section-gap">
      <div>
        <div className="hub-row hub-placeholder-head">
          <h1 className="hub-page-title">{title}</h1>
          <span className="hub-chip">In build</span>
        </div>
        <p className="hub-subline hub-prose">{intro}</p>
      </div>

      <div className="hub-card">
        <p className="hub-card-label">What this section will hold</p>
        <ul className="hub-bullets">
          {points.map((point) => (
            <li key={point} className="hub-muted">
              {point}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
