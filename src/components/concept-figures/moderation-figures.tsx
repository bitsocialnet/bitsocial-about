import {
  BLUE_CORE,
  BLUE_GLOW,
  BLUE_SOFT,
  CornerTicks,
  PeerDot,
  ShieldEmblem,
  hexPath,
} from "@/components/concept-figures/primitives";

/**
 * Text-only Protocol / Moderation schematics: 320×132 recessed proof bands
 * placed between the Myth+Reality heading and the supporting technical bullet points.
 */

export function CommunityRulesFigure({ uid }: { uid: string }) {
  const zones = [62, 160, 258];

  return (
    <>
      <CornerTicks w={320} h={132} pad={9} />
      {zones.map((cx) => (
        <circle
          key={`halo-${cx}`}
          cx={cx}
          cy={66}
          r={46}
          fill={`url(#${uid}-blue-halo)`}
          stroke="none"
        />
      ))}

      {/* Open protocol horizon — clear space above with zero global admin */}
      <line x1={20} y1={110} x2={300} y2={110} stroke={`url(#${uid}-fade-rail)`} strokeWidth={1} />

      {/* Three independent sovereign communities, each with its own local policy shield */}
      {zones.map((cx, idx) => (
        <g key={cx}>
          {/* Outer sovereign perimeter */}
          <path
            d={hexPath(cx, 66, 36)}
            fill={`url(#${uid}-neutral-panel)`}
            stroke="currentColor"
            strokeOpacity={0.34}
            strokeWidth={1.2}
          />
          {/* Inner active rule ring */}
          <path
            d={hexPath(cx, 66, 28)}
            fill="none"
            stroke={BLUE_GLOW}
            strokeOpacity={0.36}
            strokeWidth={1}
            strokeDasharray={idx === 1 ? undefined : "3 3"}
          />
          {/* Local policy shield */}
          <ShieldEmblem cx={cx} cy={62} scale={0.95} accent />
          {/* Distinct rule-hash ticks beneath each shield showing independent rulesets */}
          <line
            x1={cx - 12}
            y1={82}
            x2={cx - 12 + (idx === 0 ? 24 : idx === 1 ? 16 : 20)}
            y2={82}
            stroke={BLUE_SOFT}
            strokeOpacity={0.65}
            strokeWidth={1.5}
          />
          <line
            x1={cx - 8}
            y1={87}
            x2={cx - 8 + (idx === 2 ? 18 : 12)}
            y2={87}
            stroke="currentColor"
            strokeOpacity={0.35}
            strokeWidth={1.3}
          />
        </g>
      ))}
    </>
  );
}

export function AppFiltersFigure({ uid }: { uid: string }) {
  // Incoming network communities: 3 safe, 1 flagged
  const streams = [
    { y: 30, blocked: false },
    { y: 56, blocked: true },
    { y: 82, blocked: false },
    { y: 106, blocked: false },
  ];

  return (
    <>
      <CornerTicks w={320} h={132} pad={9} />
      <circle cx={142} cy={68} r={66} fill={`url(#${uid}-blue-halo)`} stroke="none" />

      {/* Left: Open network streams entering the client */}
      {streams.map((s) => (
        <g key={s.y}>
          <PeerDot cx={42} cy={s.y} muted={s.blocked} r={3.6} />
          <line
            x1={48}
            y1={s.y}
            x2={126}
            y2={s.y}
            stroke={s.blocked ? "currentColor" : BLUE_GLOW}
            strokeOpacity={s.blocked ? 0.35 : 0.62}
            strokeWidth={1.3}
            strokeDasharray={s.blocked ? "3 3.5" : undefined}
          />
          {s.blocked ? (
            /* Flagged community stopped cleanly at the app filter lens */
            <g>
              <circle
                cx={112}
                cy={s.y}
                r={7}
                fill="hsl(var(--background))"
                stroke="currentColor"
                strokeOpacity={0.75}
                strokeWidth={1.3}
              />
              <path
                d={`M109 ${s.y - 3}l6 6M115 ${s.y - 3}l-6 6`}
                stroke="currentColor"
                strokeOpacity={0.85}
                strokeWidth={1.35}
              />
            </g>
          ) : null}
        </g>
      ))}

      {/* Center: App's local moderation / reputation filter lens */}
      <rect
        x={128}
        y={18}
        width={22}
        height={98}
        rx={11}
        fill={`url(#${uid}-blue-panel)`}
        stroke={BLUE_GLOW}
        strokeOpacity={0.82}
        strokeWidth={1.45}
      />
      {[36, 52, 68, 84, 100].map((y) => (
        <line
          key={y}
          x1={134}
          y1={y}
          x2={144}
          y2={y}
          stroke={BLUE_SOFT}
          strokeOpacity={0.65}
          strokeWidth={1.3}
        />
      ))}

      {/* Right: Curated app feed showing only allowed communities */}
      <rect
        x={178}
        y={18}
        width={116}
        height={98}
        rx={10}
        fill={`url(#${uid}-neutral-panel)`}
        stroke="currentColor"
        strokeOpacity={0.42}
        strokeWidth={1.2}
      />
      {[30, 82, 106].map((y, idx) => {
        const targetY = 38 + idx * 28;
        return (
          <g key={y}>
            <path
              d={`M150 ${y} C164 ${y} 164 ${targetY} 178 ${targetY}`}
              stroke={BLUE_GLOW}
              strokeOpacity={0.72}
              strokeWidth={1.35}
            />
            <rect
              x={188}
              y={targetY - 9}
              width={96}
              height={18}
              rx={5}
              fill={BLUE_GLOW}
              fillOpacity={0.08}
              stroke={BLUE_GLOW}
              strokeOpacity={0.32}
              strokeWidth={1}
            />
            <circle cx={198} cy={targetY} r={2.6} fill={BLUE_GLOW} stroke="none" />
            <line
              x1={206}
              y1={targetY}
              x2={260}
              y2={targetY}
              stroke="currentColor"
              strokeOpacity={0.55}
              strokeWidth={1.35}
            />
            <path
              d={`M268 ${targetY}l2.2 2.4 4.3-4.8`}
              fill="none"
              stroke={BLUE_GLOW}
              strokeOpacity={0.9}
              strokeWidth={1.35}
            />
          </g>
        );
      })}
    </>
  );
}

export function TextOnlyFigure({ uid }: { uid: string }) {
  return (
    <>
      <CornerTicks w={320} h={132} pad={9} />
      <circle cx={88} cy={66} r={66} fill={`url(#${uid}-blue-halo)`} stroke="none" />

      {/* Vertical dashed boundary separating P2P text protocol from external web media */}
      <line
        x1={174}
        y1={16}
        x2={174}
        y2={116}
        stroke="currentColor"
        strokeOpacity={0.28}
        strokeWidth={1.15}
        strokeDasharray="4 4"
      />

      {/* Left zone: Open P2P swarm carrying lightweight text payloads */}
      <path
        d="M36 42 L86 28 L142 46 L136 98 L68 106 L36 42 M86 28 L68 106"
        stroke={BLUE_CORE}
        strokeOpacity={0.35}
        strokeWidth={1.1}
      />
      {[
        [36, 42],
        [86, 28],
        [142, 46],
        [136, 98],
        [68, 106],
      ].map(([cx, cy]) => (
        <PeerDot key={`${cx}-${cy}`} cx={cx} cy={cy} accent r={3} />
      ))}

      {/* Structured text-only post packet inside the P2P protocol */}
      <rect
        x={56}
        y={42}
        width={68}
        height={50}
        rx={8}
        fill="hsl(var(--background))"
        stroke={BLUE_GLOW}
        strokeOpacity={0.85}
        strokeWidth={1.4}
      />
      <rect
        x={56}
        y={42}
        width={68}
        height={50}
        rx={8}
        fill={`url(#${uid}-blue-panel)`}
        stroke="none"
      />
      <path
        d="M66 56h48M66 65h42M66 74h32"
        stroke={BLUE_GLOW}
        strokeOpacity={0.88}
        strokeWidth={1.5}
      />
      {/* Highlighted external URL link bar inside the text payload */}
      <line
        x1={66}
        y1={83}
        x2={106}
        y2={83}
        stroke={BLUE_SOFT}
        strokeOpacity={0.85}
        strokeWidth={1.5}
        strokeDasharray="2 2.5"
      />

      {/* Outbound URL reference arrow crossing the protocol boundary */}
      <path
        d="M124 68 H200"
        stroke="currentColor"
        strokeOpacity={0.55}
        strokeWidth={1.25}
        strokeDasharray="3 3.5"
      />
      <path
        d="M194 63l6 5-6 5"
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.72}
        strokeWidth={1.3}
      />

      {/* Right zone: External media hosted outside the P2P network */}
      <rect
        x={206}
        y={32}
        width={88}
        height={68}
        rx={9}
        fill={`url(#${uid}-neutral-panel)`}
        stroke="currentColor"
        strokeOpacity={0.42}
        strokeWidth={1.2}
        strokeDasharray="4 4"
      />
      {/* Crisp geometric media / image + video frame */}
      <circle
        cx={226}
        cy={50}
        r={5}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.45}
        strokeWidth={1.2}
      />
      <path
        d="M214 88 L234 66 L248 79 L262 62 L286 88"
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.45}
        strokeWidth={1.3}
      />
      {/* Subtle external-link corner glyph */}
      <path
        d="M276 42h8v8M284 42l-9 9"
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.55}
        strokeWidth={1.2}
      />
    </>
  );
}
