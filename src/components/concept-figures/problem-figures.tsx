import { CornerTicks, LockGlyph, PeerDot, hexPath } from "@/components/concept-figures/primitives";

/**
 * Problem schematics stay strictly monochrome/neutral (DESIGN.md Blue Signal Rule):
 * Bitsocial blue appears only when introducing Bitsocial's architecture below.
 */

export function RentedIdentityFigure({ uid }: { uid: string }) {
  return (
    <>
      <CornerTicks w={320} h={144} pad={10} />
      <circle cx={216} cy={72} r={62} fill={`url(#${uid}-neutral-halo)`} stroke="none" />

      {/* User identity card on the left — detached from actual custody */}
      <rect
        x={28}
        y={44}
        width={68}
        height={56}
        rx={9}
        fill={`url(#${uid}-neutral-panel)`}
        stroke="currentColor"
        strokeOpacity={0.5}
        strokeWidth={1.25}
      />
      <circle
        cx={48}
        cy={65}
        r={8}
        fill="currentColor"
        fillOpacity={0.07}
        stroke="currentColor"
        strokeOpacity={0.6}
        strokeWidth={1.2}
      />
      <circle cx={48} cy={65} r={2.5} fill="currentColor" fillOpacity={0.55} stroke="none" />
      <path
        d="M62 61h24M62 69h18M40 85h44"
        stroke="currentColor"
        strokeOpacity={0.38}
        strokeWidth={1.3}
      />

      {/* Fragile dashed lease tether with explicit revocation break */}
      <path
        d="M96 72h26"
        stroke="currentColor"
        strokeOpacity={0.45}
        strokeWidth={1.25}
        strokeDasharray="3 3.5"
      />
      <path
        d="M142 72h28"
        stroke="currentColor"
        strokeOpacity={0.3}
        strokeWidth={1.25}
        strokeDasharray="3 3.5"
      />
      {/* Severed/revocable gate symbol */}
      <g stroke="currentColor" strokeWidth={1.35}>
        <line x1={124} y1={63} x2={124} y2={81} strokeOpacity={0.75} />
        <line x1={140} y1={63} x2={140} y2={81} strokeOpacity={0.4} />
        <path d="M128.5 67.5l7 9M135.5 67.5l-7 9" strokeOpacity={0.85} />
      </g>

      {/* Monolithic corporate database stack on the right holding the row + key */}
      <rect
        x={170}
        y={22}
        width={122}
        height={100}
        rx={12}
        fill={`url(#${uid}-neutral-panel)`}
        stroke="currentColor"
        strokeOpacity={0.62}
        strokeWidth={1.4}
      />
      {/* Database ledger rows */}
      {[38, 60, 82, 102].map((y, idx) => (
        <g key={y}>
          <rect
            x={182}
            y={y}
            width={74}
            height={13}
            rx={3.5}
            fill="currentColor"
            fillOpacity={idx === 1 ? 0.14 : 0.04}
            stroke="currentColor"
            strokeOpacity={idx === 1 ? 0.65 : 0.2}
            strokeWidth={idx === 1 ? 1.2 : 0.9}
          />
          <circle
            cx={190}
            cy={y + 6.5}
            r={2}
            fill="currentColor"
            fillOpacity={idx === 1 ? 0.85 : 0.3}
            stroke="none"
          />
          <line
            x1={197}
            y1={y + 6.5}
            x2={idx === 1 ? 246 : 236}
            y2={y + 6.5}
            stroke="currentColor"
            strokeOpacity={idx === 1 ? 0.72 : 0.25}
            strokeWidth={1.3}
          />
        </g>
      ))}

      {/* Custody padlock held strictly inside the company's vault */}
      <rect
        x={262}
        y={52}
        width={22}
        height={40}
        rx={6}
        fill="currentColor"
        fillOpacity={0.08}
        stroke="currentColor"
        strokeOpacity={0.35}
        strokeWidth={1}
      />
      <LockGlyph cx={273} cy={72} scale={0.92} />
    </>
  );
}

export function SingleOwnerFigure({ uid }: { uid: string }) {
  const cx = 160;
  const cy = 72;
  const rx = 104;
  const ry = 46;
  const nodes = Array.from({ length: 8 }, (_, i) => {
    const angle = (i * Math.PI) / 4;
    return {
      x: cx + rx * Math.cos(angle),
      y: cy + ry * Math.sin(angle),
      // Gap point halfway toward the broken central hub
      midX: cx + rx * 0.42 * Math.cos(angle),
      midY: cy + ry * 0.42 * Math.sin(angle),
    };
  });

  return (
    <>
      <CornerTicks w={320} h={144} pad={10} />
      <circle cx={cx} cy={cy} r={56} fill={`url(#${uid}-neutral-halo)`} stroke="none" />

      {/* Outer ring guide emphasizing no peer-to-peer edges exist */}
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.1}
        strokeWidth={1}
        strokeDasharray="2 5"
      />

      {/* Star spokes — all severed at the single central hub */}
      {nodes.map((n, i) => (
        <g key={i}>
          <line
            x1={n.x}
            y1={n.y}
            x2={n.midX}
            y2={n.midY}
            stroke="currentColor"
            strokeOpacity={0.28}
            strokeWidth={1.15}
            strokeDasharray="3 4"
          />
          <PeerDot cx={n.x} cy={n.y} r={3.6} muted />
        </g>
      ))}

      {/* Central monolithic hub — fractured / single point of failure */}
      <rect
        x={cx - 24}
        y={cy - 22}
        width={48}
        height={44}
        rx={9}
        fill={`url(#${uid}-neutral-panel)`}
        stroke="currentColor"
        strokeOpacity={0.75}
        strokeWidth={1.45}
      />
      {/* Internal server blades */}
      <path
        d={`M${cx - 14} ${cy - 9}h12M${cx - 14} ${cy + 1}h9M${cx - 14} ${cy + 11}h14`}
        stroke="currentColor"
        strokeOpacity={0.32}
        strokeWidth={1.3}
      />
      {/* Clean diagonal architectural fault line across the hub */}
      <line
        x1={cx - 18}
        y1={cy + 20}
        x2={cx + 18}
        y2={cy - 20}
        stroke="hsl(var(--background))"
        strokeWidth={4}
      />
      <line
        x1={cx - 18}
        y1={cy + 20}
        x2={cx + 18}
        y2={cy - 20}
        stroke="currentColor"
        strokeOpacity={0.92}
        strokeWidth={1.65}
      />
    </>
  );
}

export function OneRulebookFigure({ uid }: { uid: string }) {
  const targets = [58, 126, 194, 262];

  return (
    <>
      <CornerTicks w={320} h={144} pad={10} />
      <circle cx={160} cy={38} r={54} fill={`url(#${uid}-neutral-halo)`} stroke="none" />

      {/* Single top-down central authority monolith */}
      <rect
        x={122}
        y={14}
        width={76}
        height={32}
        rx={7}
        fill={`url(#${uid}-neutral-panel)`}
        stroke="currentColor"
        strokeOpacity={0.78}
        strokeWidth={1.4}
      />
      {/* Rule lines inside the single global policy plate */}
      <path
        d="M134 25h34M134 32h24M134 38h40"
        stroke="currentColor"
        strokeOpacity={0.48}
        strokeWidth={1.3}
      />
      <circle cx={184} cy={26} r={3} fill="currentColor" fillOpacity={0.65} stroke="none" />

      {/* Single global broadcast / enforcement bus */}
      <line
        x1={160}
        y1={46}
        x2={160}
        y2={64}
        stroke="currentColor"
        strokeOpacity={0.72}
        strokeWidth={1.4}
      />
      <line
        x1={58}
        y1={64}
        x2={262}
        y2={64}
        stroke="currentColor"
        strokeOpacity={0.62}
        strokeWidth={1.4}
      />

      {/* Uniform downward stamp onto every distinct community below */}
      {targets.map((cx, idx) => (
        <g key={cx}>
          <line
            x1={cx}
            y1={64}
            x2={cx}
            y2={84}
            stroke="currentColor"
            strokeOpacity={0.55}
            strokeWidth={1.25}
          />
          <path
            d={`M${cx - 4} 79l4 5 4-5`}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.72}
            strokeWidth={1.25}
          />
          {/* Distinct community hex enclosure forced under identical global gate */}
          <path
            d={hexPath(cx, 108, 21)}
            fill={`url(#${uid}-neutral-panel)`}
            stroke="currentColor"
            strokeOpacity={0.42}
            strokeWidth={1.2}
          />
          {/* Horizontal clamp bar across each community symbolizing uniform global restriction */}
          <line
            x1={cx - 13}
            y1={108}
            x2={cx + 13}
            y2={108}
            stroke="currentColor"
            strokeOpacity={0.72}
            strokeWidth={1.5}
          />
          {/* Unique internal community dots muted beneath the clamp */}
          <circle
            cx={cx - 5 + (idx % 2) * 2}
            cy={101}
            r={1.7}
            fill="currentColor"
            fillOpacity={0.35}
            stroke="none"
          />
          <circle
            cx={cx + 6 - (idx % 3)}
            cy={115}
            r={1.7}
            fill="currentColor"
            fillOpacity={0.35}
            stroke="none"
          />
        </g>
      ))}
    </>
  );
}
