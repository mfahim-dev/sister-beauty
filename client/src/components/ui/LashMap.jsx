// The studio's signature graphic (see DESIGN.md "Lash map"): the arc of an
// eyelid, lashes per zone, each zone labelled with its length in millimetres,
// and the lavender gel pad underneath where artists write the map.

const lidPoint = (t) => {
  // Quadratic Bezier for the lash line: (40,300) → control (320,150) → (600,300)
  const x = (1 - t) ** 2 * 40 + 2 * (1 - t) * t * 320 + t ** 2 * 600;
  const y = (1 - t) ** 2 * 300 + 2 * (1 - t) * t * 150 + t ** 2 * 300;
  return { x, y };
};

const lidNormal = (t) => {
  // Derivative of the curve, rotated to point away from the eye (upwards).
  const dx = 2 * (1 - t) * (320 - 40) + 2 * t * (600 - 320);
  const dy = 2 * (1 - t) * (150 - 300) + 2 * t * (300 - 150);
  const length = Math.hypot(dx, dy);
  return { nx: dy / length, ny: -dx / length, tx: dx / length, ty: dy / length };
};

const PX_PER_MM = 10.5;
const LASHES_PER_ZONE = 9;
const T_START = 0.05;
const T_END = 0.95;

export default function LashMap({ lengths = [8, 9, 10, 11, 12, 11, 10], animate = true, className = "" }) {
  const zones = lengths.length;
  const zoneWidth = (T_END - T_START) / zones;
  const lashes = [];
  const labels = [];
  const dividers = [];

  lengths.forEach((mm, zone) => {
    const zoneStart = T_START + zone * zoneWidth;
    for (let i = 0; i < LASHES_PER_ZONE; i += 1) {
      const t = zoneStart + ((i + 0.5) / LASHES_PER_ZONE) * zoneWidth;
      const { x, y } = lidPoint(t);
      const { nx, ny, tx, ty } = lidNormal(t);
      // Small natural variation so the set doesn't look like a comb.
      const jitter = ((i * 7 + zone * 3) % 5) - 2;
      const len = mm * PX_PER_MM + jitter * 1.6;
      // Lashes fan away from the centre of the eye.
      const curl = (t - 0.5) * 0.9;
      const cx = x + nx * len * 0.62 + tx * len * curl * 0.35;
      const cy = y + ny * len * 0.62 + ty * len * curl * 0.35;
      const ex = x + nx * len + tx * len * curl * 0.55;
      const ey = y + ny * len + ty * len * curl * 0.55;
      lashes.push({ d: `M${x.toFixed(1)} ${y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`, order: lashes.length });
    }

    const mid = lidPoint(zoneStart + zoneWidth / 2);
    const midNormal = lidNormal(zoneStart + zoneWidth / 2);
    const labelDistance = Math.max(...lengths) * PX_PER_MM + 34;
    labels.push({
      x: mid.x + midNormal.nx * labelDistance,
      y: mid.y + midNormal.ny * labelDistance,
      mm,
    });

    if (zone > 0) {
      const edge = lidPoint(zoneStart);
      const edgeNormal = lidNormal(zoneStart);
      dividers.push({
        x1: edge.x,
        y1: edge.y + 4,
        x2: edge.x + edgeNormal.nx * (labelDistance - 14),
        y2: edge.y + edgeNormal.ny * (labelDistance - 14),
      });
    }
  });

  const total = lashes.length;

  return (
    <svg viewBox="0 0 640 380" className={className} aria-hidden="true" focusable="false">
      {/* Gel pad under the eye */}
      <path
        d="M58 306 Q320 168 582 306 Q320 392 58 306 Z"
        className="fill-patch"
      />
      {dividers.map((line, index) => (
        <line
          key={index}
          {...line}
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="2 5"
        />
      ))}
      <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none">
        {lashes.map((lash) => (
          <path
            key={lash.order}
            d={lash.d}
            pathLength="1"
            className={animate ? "lashmap-lash" : undefined}
            style={animate ? { animationDelay: `${120 + (lash.order / total) * 780}ms` } : undefined}
          />
        ))}
      </g>
      {/* Lash line */}
      <path d="M40 300 Q320 150 600 300" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <g className="tabular" fontFamily="'Albert Sans', sans-serif" fontSize="17" fontWeight="600" textAnchor="middle" fill="currentColor">
        {labels.map((label, index) => (
          <text key={index} x={label.x.toFixed(1)} y={label.y.toFixed(1)} dominantBaseline="middle">
            {label.mm}
          </text>
        ))}
      </g>
      <text x="320" y="352" textAnchor="middle" fontFamily="'Albert Sans', sans-serif" fontSize="14" fill="currentColor" fillOpacity="0.7">
        mm
      </text>
    </svg>
  );
}
