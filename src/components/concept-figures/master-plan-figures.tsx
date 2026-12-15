import {
  AppFrame,
  BLUE_CORE,
  BLUE_GLOW,
  BLUE_SOFT,
  PeerDot,
  hexPath,
} from "@/components/concept-figures/primitives";

/**
 * Master Plan schematics: 400×220 borderless stage diagrams opposite each timeline card
 * on desktop (and recessed card headers on mobile).
 */

export function PlanBoardsFigure({ uid }: { uid: string }) {
  return (
    <>
      <circle cx={200} cy={120} r={96} fill={`url(#${uid}-blue-halo)`} stroke="none" />

      {/* Left blueprint: 5chan-style imageboard catalog grid */}
      <AppFrame x={24} y={24} w={162} h={114} rx={10} accent uid={uid}>
        {[0, 1, 2].map((col) =>
          [0, 1].map((row) => (
            <g key={`${col}-${row}`}>
              <rect
                x={36 + col * 48}
                y={47 + row * 42}
                width={40}
                height={34}
                rx={4.5}
                fill={BLUE_GLOW}
                fillOpacity={col === 0 && row === 0 ? 0.16 : 0.06}
                stroke={BLUE_GLOW}
                strokeOpacity={col === 0 && row === 0 ? 0.72 : 0.34}
                strokeWidth={1.1}
              />
              <line
                x1={42 + col * 48}
                y1={72 + row * 42}
                x2={68 + col * 48}
                y2={72 + row * 42}
                stroke="currentColor"
                strokeOpacity={0.35}
                strokeWidth={1.2}
              />
            </g>
          )),
        )}
      </AppFrame>

      {/* Right blueprint: Seedit-style threaded forum */}
      <AppFrame x={214} y={24} w={162} h={114} rx={10} accent uid={uid}>
        {/* Thread spine */}
        <line
          x1={232}
          y1={56}
          x2={232}
          y2={122}
          stroke={BLUE_GLOW}
          strokeOpacity={0.32}
          strokeWidth={1.2}
        />
        <line
          x1={248}
          y1={76}
          x2={248}
          y2={106}
          stroke="currentColor"
          strokeOpacity={0.22}
          strokeWidth={1.1}
        />
        {[
          { x: 228, y: 52, w: 128, accent: true },
          { x: 244, y: 74, w: 112, accent: false },
          { x: 260, y: 94, w: 96, accent: false },
          { x: 244, y: 114, w: 108, accent: true },
        ].map((row) => (
          <g key={`${row.x}-${row.y}`}>
            <path
              d={`M${row.x} ${row.y + 4}l3.5-4.5 3.5 4.5`}
              fill="none"
              stroke={row.accent ? BLUE_GLOW : "currentColor"}
              strokeOpacity={row.accent ? 0.9 : 0.45}
              strokeWidth={1.3}
            />
            <line
              x1={row.x + 14}
              y1={row.y + 2}
              x2={row.x + row.w}
              y2={row.y + 2}
              stroke={row.accent ? BLUE_GLOW : "currentColor"}
              strokeOpacity={row.accent ? 0.72 : 0.36}
              strokeWidth={1.5}
            />
          </g>
        ))}
      </AppFrame>

      {/* Shared non-custodial RPC / P2P rail underneath both Phase 1 apps */}
      <path
        d="M105 138 V164 M295 138 V164"
        stroke={BLUE_GLOW}
        strokeOpacity={0.68}
        strokeWidth={1.45}
        strokeDasharray="3 3.5"
      />
      <rect
        x={52}
        y={164}
        width={296}
        height={24}
        rx={12}
        fill={`url(#${uid}-blue-panel)`}
        stroke={BLUE_GLOW}
        strokeOpacity={0.48}
        strokeWidth={1.25}
      />
      <line
        x1={76}
        y1={176}
        x2={324}
        y2={176}
        stroke={`url(#${uid}-blue-line)`}
        strokeWidth={1.6}
      />
      {[105, 200, 295].map((cx, i) => (
        <PeerDot key={cx} cx={cx} cy={176} accent halo={i === 1} r={4} />
      ))}
    </>
  );
}

export function PlanFeedFigure({ uid }: { uid: string }) {
  return (
    <>
      <circle cx={200} cy={110} r={96} fill={`url(#${uid}-blue-halo)`} stroke="none" />

      {/* Center: Focused decentralized real-time public feed */}
      <AppFrame x={116} y={20} w={168} h={180} rx={12} accent uid={uid}>
        {[58, 108, 158].map((y, idx) => (
          <g key={y}>
            {idx > 0 ? (
              <line
                x1={126}
                y1={y - 24}
                x2={274}
                y2={y - 24}
                stroke="currentColor"
                strokeOpacity={0.14}
                strokeWidth={1}
              />
            ) : null}
            {/* Author profile node */}
            <circle
              cx={140}
              cy={y}
              r={8.5}
              fill={idx === 1 ? BLUE_GLOW : "currentColor"}
              fillOpacity={idx === 1 ? 0.16 : 0.08}
              stroke={idx === 1 ? BLUE_GLOW : "currentColor"}
              strokeOpacity={idx === 1 ? 0.85 : 0.4}
              strokeWidth={1.2}
            />
            <circle
              cx={140}
              cy={y}
              r={2.5}
              fill={idx === 1 ? BLUE_GLOW : "currentColor"}
              fillOpacity={idx === 1 ? 0.95 : 0.45}
              stroke="none"
            />
            {/* Post lines */}
            <line
              x1={158}
              y1={y - 5}
              x2={262}
              y2={y - 5}
              stroke="currentColor"
              strokeOpacity={idx === 1 ? 0.72 : 0.45}
              strokeWidth={1.5}
            />
            <line
              x1={158}
              y1={y + 4}
              x2={idx === 0 ? 236 : idx === 1 ? 248 : 224}
              y2={y + 4}
              stroke="currentColor"
              strokeOpacity={0.28}
              strokeWidth={1.35}
            />
            {/* Reply / repost pulse indicators */}
            <circle
              cx={162}
              cy={y + 14}
              r={1.8}
              fill={BLUE_GLOW}
              fillOpacity={0.75}
              stroke="none"
            />
            <circle
              cx={180}
              cy={y + 14}
              r={1.8}
              fill="currentColor"
              fillOpacity={0.32}
              stroke="none"
            />
            <circle
              cx={198}
              cy={y + 14}
              r={1.8}
              fill="currentColor"
              fillOpacity={0.32}
              stroke="none"
            />
          </g>
        ))}
      </AppFrame>

      {/* Left & right flanks: Independent low-spec profile nodes syncing over non-custodial RPC */}
      {[
        { x: 30, y: 54 },
        { x: 24, y: 112 },
        { x: 34, y: 164 },
      ].map((n, i) => (
        <g key={`l-${n.y}`}>
          <path
            d={`M${n.x + 28} ${n.y} C84 ${n.y} 92 ${58 + i * 50} 116 ${58 + i * 50}`}
            stroke={BLUE_GLOW}
            strokeOpacity={i === 1 ? 0.78 : 0.35}
            strokeWidth={i === 1 ? 1.5 : 1.15}
            strokeDasharray={i === 1 ? undefined : "3 3.5"}
          />
          <rect
            x={n.x}
            y={n.y - 12}
            width={28}
            height={24}
            rx={6}
            fill={`url(#${uid}-neutral-panel)`}
            stroke={i === 1 ? BLUE_GLOW : "currentColor"}
            strokeOpacity={i === 1 ? 0.75 : 0.42}
            strokeWidth={1.2}
          />
          <PeerDot cx={n.x + 14} cy={n.y} accent={i === 1} r={2.8} />
        </g>
      ))}

      {[
        { x: 342, y: 54 },
        { x: 348, y: 112 },
        { x: 338, y: 164 },
      ].map((n, i) => (
        <g key={`r-${n.y}`}>
          <path
            d={`M284 ${58 + i * 50} C312 ${58 + i * 50} 316 ${n.y} ${n.x} ${n.y}`}
            stroke={BLUE_GLOW}
            strokeOpacity={i === 1 ? 0.78 : 0.35}
            strokeWidth={i === 1 ? 1.5 : 1.15}
            strokeDasharray={i === 1 ? undefined : "3 3.5"}
          />
          <rect
            x={n.x}
            y={n.y - 12}
            width={28}
            height={24}
            rx={6}
            fill={`url(#${uid}-neutral-panel)`}
            stroke={i === 1 ? BLUE_GLOW : "currentColor"}
            strokeOpacity={i === 1 ? 0.75 : 0.42}
            strokeWidth={1.2}
          />
          <PeerDot cx={n.x + 14} cy={n.y} accent={i === 1} r={2.8} />
        </g>
      ))}
    </>
  );
}

export function PlanChainFigure({ uid }: { uid: string }) {
  const blocks = [44, 158, 272];

  return (
    <>
      <circle cx={200} cy={88} r={96} fill={`url(#${uid}-blue-halo)`} stroke="none" />

      {/* Upper L2 appchain blocks */}
      {/* Cryptographic hash chain connectors between blocks */}
      <line x1={128} y1={84} x2={158} y2={84} stroke={BLUE_GLOW} strokeWidth={1.8} />
      <line x1={242} y1={84} x2={272} y2={84} stroke={BLUE_GLOW} strokeWidth={1.8} />
      <line
        x1={356}
        y1={84}
        x2={382}
        y2={84}
        stroke={BLUE_SOFT}
        strokeOpacity={0.5}
        strokeWidth={1.4}
        strokeDasharray="3 4"
      />

      {blocks.map((x, idx) => (
        <g key={x}>
          {/* Isometric top cap accent for architectural block depth */}
          <rect
            x={x}
            y={50}
            width={84}
            height={68}
            rx={11}
            fill={`url(#${uid}-blue-panel)`}
            stroke={BLUE_GLOW}
            strokeOpacity={idx === 1 ? 0.95 : 0.7}
            strokeWidth={idx === 1 ? 1.65 : 1.35}
          />
          {/* Block header bar */}
          <line
            x1={x}
            y1={70}
            x2={x + 84}
            y2={70}
            stroke={BLUE_GLOW}
            strokeOpacity={0.32}
            strokeWidth={1}
          />
          <circle cx={x + 14} cy={60} r={2.6} fill={BLUE_GLOW} stroke="none" />
          <line
            x1={x + 24}
            y1={60}
            x2={x + 68}
            y2={60}
            stroke={BLUE_SOFT}
            strokeOpacity={0.8}
            strokeWidth={1.4}
          />
          {/* Transactions / domain & tipping records inside block */}
          <line
            x1={x + 14}
            y1={84}
            x2={x + 68}
            y2={84}
            stroke="currentColor"
            strokeOpacity={0.45}
            strokeWidth={1.4}
          />
          <line
            x1={x + 14}
            y1={95}
            x2={x + 54}
            y2={95}
            stroke="currentColor"
            strokeOpacity={0.28}
            strokeWidth={1.3}
          />
          <line
            x1={x + 14}
            y1={106}
            x2={x + 62}
            y2={106}
            stroke="currentColor"
            strokeOpacity={0.22}
            strokeWidth={1.3}
          />
          {/* Vertical settlement proof anchoring to L1 foundation below */}
          <line
            x1={x + 42}
            y1={118}
            x2={x + 42}
            y2={164}
            stroke={BLUE_CORE}
            strokeOpacity={0.45}
            strokeWidth={1.2}
            strokeDasharray="3 3.5"
          />
          <PeerDot cx={x + 42} cy={164} accent={idx === 1} r={3.2} />
        </g>
      ))}

      {/* Chain link nodes */}
      <PeerDot cx={143} cy={84} accent r={3.2} />
      <PeerDot cx={257} cy={84} accent r={3.2} />

      {/* Lower Ethereum L1 settlement base layer */}
      <rect
        x={32}
        y={164}
        width={336}
        height={24}
        rx={12}
        fill={`url(#${uid}-neutral-panel)`}
        stroke="currentColor"
        strokeOpacity={0.34}
        strokeWidth={1.2}
      />
      {/* Diamond Ethereum-style geometric anchor glyph centered in base layer */}
      <path
        d="M200 169 L206 176 L200 183 L194 176 Z"
        fill={BLUE_GLOW}
        fillOpacity={0.22}
        stroke={BLUE_GLOW}
        strokeOpacity={0.8}
        strokeWidth={1.15}
      />
    </>
  );
}

export function PlanProvidersFigure({ uid }: { uid: string }) {
  const providers = [
    { y: 36, active: false },
    { y: 84, active: true },
    { y: 132, active: false },
    { y: 180, active: false },
  ];

  return (
    <>
      <circle cx={268} cy={88} r={88} fill={`url(#${uid}-blue-halo)`} stroke="none" />

      {/* Left: Sovereign user / client peer choosing freely among competing providers */}
      <path
        d={hexPath(70, 108, 28)}
        fill={`url(#${uid}-neutral-panel)`}
        stroke="currentColor"
        strokeOpacity={0.6}
        strokeWidth={1.4}
      />
      <PeerDot cx={70} cy={108} accent halo r={4.8} />

      {/* Switching bus */}
      <line x1={98} y1={108} x2={138} y2={108} stroke={BLUE_GLOW} strokeWidth={1.6} />
      <PeerDot cx={138} cy={108} accent r={3.8} />

      {/* Provider cards on the right: one active in blue, three swappable alternatives */}
      {providers.map((p, idx) => (
        <g key={p.y}>
          <path
            d={`M138 108 C174 108 174 ${p.y} 214 ${p.y}`}
            stroke={p.active ? BLUE_GLOW : "currentColor"}
            strokeOpacity={p.active ? 0.92 : 0.28}
            strokeWidth={p.active ? 1.7 : 1.15}
            strokeDasharray={p.active ? undefined : "3.5 3.5"}
          />
          <rect
            x={214}
            y={p.y - 17}
            width={150}
            height={34}
            rx={9}
            fill={p.active ? `url(#${uid}-blue-panel)` : `url(#${uid}-neutral-panel)`}
            stroke={p.active ? BLUE_GLOW : "currentColor"}
            strokeOpacity={p.active ? 0.88 : 0.34}
            strokeWidth={p.active ? 1.5 : 1.15}
          />
          {/* Distinct service indicator dot + metric bars */}
          <PeerDot cx={232} cy={p.y} accent={p.active} muted={!p.active} r={3.2} />
          <line
            x1={246}
            y1={p.y - 4}
            x2={246 + (idx % 2 === 0 ? 72 : 84)}
            y2={p.y - 4}
            stroke={p.active ? BLUE_SOFT : "currentColor"}
            strokeOpacity={p.active ? 0.9 : 0.42}
            strokeWidth={1.5}
          />
          <line
            x1={246}
            y1={p.y + 5}
            x2={246 + (idx === 1 ? 58 : 44)}
            y2={p.y + 5}
            stroke="currentColor"
            strokeOpacity={p.active ? 0.45 : 0.24}
            strokeWidth={1.3}
          />
          {p.active ? (
            <path
              d={`M344 ${p.y}l2.5 2.8 5.2-5.6`}
              fill="none"
              stroke={BLUE_GLOW}
              strokeWidth={1.6}
            />
          ) : null}
        </g>
      ))}
    </>
  );
}

export function PlanAllFigure({ uid }: { uid: string }) {
  // Five diverse social formats orbiting one shared open P2P protocol ring
  const clients = [
    { cx: 52, cy: 52, kind: "video" as const },
    { cx: 126, cy: 36, kind: "writing" as const },
    { cx: 200, cy: 30, kind: "funding" as const },
    { cx: 274, cy: 36, kind: "forum" as const },
    { cx: 348, cy: 52, kind: "profile" as const },
  ];

  const meshNodes: Array<[number, number]> = [
    [96, 152],
    [152, 134],
    [200, 158],
    [248, 134],
    [304, 152],
    [200, 192],
  ];

  const meshEdges: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [0, 2],
    [2, 4],
    [1, 3],
    [0, 5],
    [2, 5],
    [4, 5],
  ];

  return (
    <>
      <circle cx={200} cy={154} r={96} fill={`url(#${uid}-blue-halo)`} stroke="none" />

      {/* Subtle orbital horizon arc echoing Bitsocial's Hero planet geometry */}
      <path
        d="M28 164 A192 78 0 0 1 372 164"
        fill="none"
        stroke={BLUE_GLOW}
        strokeOpacity={0.22}
        strokeWidth={1.1}
        strokeDasharray="3 5"
      />

      {/* Conduits connecting all 5 social formats down into the shared protocol mesh */}
      {clients.map((c, idx) => {
        const target = meshNodes[idx];
        return (
          <path
            key={c.kind}
            d={`M${c.cx} ${c.cy + 24} C${c.cx} 112 ${target[0]} 112 ${target[0]} ${target[1]}`}
            stroke={BLUE_GLOW}
            strokeOpacity={0.46}
            strokeWidth={1.25}
          />
        );
      })}

      {/* Five distinct social client formats */}
      {clients.map((c) => (
        <g key={c.kind}>
          <rect
            x={c.cx - 26}
            y={c.cy - 22}
            width={52}
            height={44}
            rx={9}
            fill={`url(#${uid}-neutral-panel)`}
            stroke="currentColor"
            strokeOpacity={0.46}
            strokeWidth={1.2}
          />
          {c.kind === "video" ? (
            <path
              d={`M${c.cx - 5} ${c.cy - 7}l13 7-13 7z`}
              fill={BLUE_GLOW}
              fillOpacity={0.22}
              stroke={BLUE_GLOW}
              strokeWidth={1.35}
            />
          ) : null}
          {c.kind === "writing" ? (
            <path
              d={`M${c.cx - 14} ${c.cy - 7}h28M${c.cx - 14} ${c.cy}h26M${c.cx - 14} ${c.cy + 7}h18`}
              stroke="currentColor"
              strokeOpacity={0.62}
              strokeWidth={1.4}
            />
          ) : null}
          {c.kind === "funding" ? (
            <g stroke={BLUE_GLOW} strokeWidth={1.7}>
              <line
                x1={c.cx - 11}
                y1={c.cy + 9}
                x2={c.cx - 11}
                y2={c.cy + 1}
                strokeOpacity={0.55}
              />
              <line x1={c.cx - 4} y1={c.cy + 9} x2={c.cx - 4} y2={c.cy - 4} strokeOpacity={0.75} />
              <line x1={c.cx + 3} y1={c.cy + 9} x2={c.cx + 3} y2={c.cy - 9} strokeOpacity={0.95} />
              <line x1={c.cx + 10} y1={c.cy + 9} x2={c.cx + 10} y2={c.cy - 2} strokeOpacity={0.7} />
            </g>
          ) : null}
          {c.kind === "forum" ? (
            <g stroke="currentColor" strokeOpacity={0.6} strokeWidth={1.35}>
              <line x1={c.cx - 14} y1={c.cy - 7} x2={c.cx + 12} y2={c.cy - 7} />
              <line x1={c.cx - 8} y1={c.cy} x2={c.cx + 14} y2={c.cy} />
              <line x1={c.cx - 8} y1={c.cy + 7} x2={c.cx + 8} y2={c.cy + 7} />
            </g>
          ) : null}
          {c.kind === "profile" ? (
            <g>
              <circle
                cx={c.cx - 8}
                cy={c.cy}
                r={5.5}
                fill={BLUE_GLOW}
                fillOpacity={0.18}
                stroke={BLUE_GLOW}
                strokeWidth={1.2}
              />
              <path
                d={`M${c.cx + 2} ${c.cy - 3}h12M${c.cx + 2} ${c.cy + 4}h9`}
                stroke="currentColor"
                strokeOpacity={0.55}
                strokeWidth={1.35}
              />
            </g>
          ) : null}
        </g>
      ))}

      {/* Unified open Bitsocial P2P swarm layer below */}
      {meshEdges.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          x1={meshNodes[a][0]}
          y1={meshNodes[a][1]}
          x2={meshNodes[b][0]}
          y2={meshNodes[b][1]}
          stroke={BLUE_GLOW}
          strokeOpacity={0.68}
          strokeWidth={1.4}
        />
      ))}
      {meshNodes.map(([cx, cy], idx) => (
        <PeerDot key={`${cx}-${cy}`} cx={cx} cy={cy} accent halo={idx === 2 || idx === 5} r={4} />
      ))}
    </>
  );
}
