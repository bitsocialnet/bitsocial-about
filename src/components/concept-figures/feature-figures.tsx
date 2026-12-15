import {
  AppFrame,
  BLUE_CORE,
  BLUE_GLOW,
  BLUE_SOFT,
  CryptoKey,
  PeerDot,
  ShieldEmblem,
  hexPath,
} from "@/components/concept-figures/primitives";

/**
 * Core Features schematics: 380×210 borderless observatory stages on desktop,
 * and recessed card headers on mobile. Protocol Blue marks Bitsocial's primitives.
 */

export function OpenSourceFigure({ uid }: { uid: string }) {
  return (
    <>
      <circle cx={260} cy={105} r={92} fill={`url(#${uid}-blue-halo)`} stroke="none" />

      {/* Subtle architectural baseline */}
      <line x1={18} y1={186} x2={362} y2={186} stroke={`url(#${uid}-fade-rail)`} strokeWidth={1} />

      {/* Public source repository module on left */}
      <AppFrame x={24} y={48} w={132} h={114} rx={11} uid={uid}>
        {/* Crisp geometric < / > code emblem + structured inspectable lines */}
        <g stroke="currentColor" strokeOpacity={0.72} strokeWidth={1.5}>
          <path d="M56 82 L44 94 L56 106" />
          <path d="M84 82 L96 94 L84 106" />
          <path d="M75 78 L65 110" stroke={BLUE_GLOW} strokeOpacity={0.95} />
        </g>
        <g stroke="currentColor" strokeOpacity={0.28} strokeWidth={1.4}>
          <line x1={42} y1={126} x2={116} y2={126} />
          <line x1={42} y1={136} x2={98} y2={136} />
          <line x1={42} y1={146} x2={128} y2={146} />
        </g>
        {/* Open-inspect commit pulse on right margin */}
        <circle cx={136} cy={94} r={3.5} fill={BLUE_GLOW} stroke="none" />
      </AppFrame>

      {/* Permissionless fork & branch topology radiating into independent builds */}
      <path d="M156 105 H204" stroke={BLUE_GLOW} strokeOpacity={0.85} strokeWidth={1.6} />
      {/* Upper fork curve */}
      <path
        d="M196 105 C224 105 224 48 262 48 H318"
        stroke={`url(#${uid}-blue-line)`}
        strokeWidth={1.6}
      />
      {/* Center main branch */}
      <path d="M204 105 H330" stroke={BLUE_GLOW} strokeOpacity={0.92} strokeWidth={1.7} />
      {/* Lower fork curve */}
      <path
        d="M196 105 C224 105 224 162 262 162 H318"
        stroke={`url(#${uid}-blue-line)`}
        strokeWidth={1.6}
      />
      {/* Secondary sub-fork */}
      <path
        d="M254 105 C272 105 276 76 298 76 H328"
        stroke={BLUE_SOFT}
        strokeOpacity={0.55}
        strokeWidth={1.25}
        strokeDasharray="3 3.5"
      />

      {/* Downstream community/client fork endpoints */}
      <rect
        x={318}
        y={34}
        width={38}
        height={28}
        rx={7}
        fill={`url(#${uid}-blue-panel)`}
        stroke={BLUE_GLOW}
        strokeOpacity={0.68}
        strokeWidth={1.25}
      />
      <path d="M327 45h20M327 52h13" stroke={BLUE_SOFT} strokeOpacity={0.75} strokeWidth={1.3} />

      <rect
        x={318}
        y={148}
        width={38}
        height={28}
        rx={7}
        fill={`url(#${uid}-blue-panel)`}
        stroke={BLUE_GLOW}
        strokeOpacity={0.68}
        strokeWidth={1.25}
      />
      <path d="M327 159h20M327 166h14" stroke={BLUE_SOFT} strokeOpacity={0.75} strokeWidth={1.3} />

      {/* Commit & branch vertices */}
      <PeerDot cx={196} cy={105} accent halo r={4.5} />
      <PeerDot cx={254} cy={105} accent r={3.6} />
      <PeerDot cx={262} cy={48} accent r={3.6} />
      <PeerDot cx={262} cy={162} accent r={3.6} />
      <PeerDot cx={332} cy={105} accent halo r={4.5} />
      <PeerDot cx={330} cy={76} accent r={3} />
    </>
  );
}

export function PeerToPeerFigure({ uid }: { uid: string }) {
  // Node 4 is the live browser-tab peer joining the swarm directly on bottom-right.
  const nodes: Array<[number, number, boolean]> = [
    [76, 62, false],
    [152, 36, true],
    [238, 42, false],
    [308, 72, true],
    [318, 152, true],
    [216, 174, true],
    [126, 164, false],
    [68, 126, true],
    [186, 104, true],
  ];

  // Rich leaderless mesh chords — every peer connects to 3-4 neighbors
  const edges: Array<[number, number, boolean]> = [
    [0, 1, true],
    [1, 2, true],
    [2, 3, true],
    [3, 4, true],
    [4, 5, true],
    [5, 6, false],
    [6, 7, true],
    [7, 0, false],
    [0, 8, false],
    [1, 8, true],
    [2, 8, false],
    [3, 8, true],
    [4, 8, true],
    [5, 8, true],
    [6, 8, false],
    [7, 8, true],
    [1, 3, false],
    [5, 7, false],
  ];

  return (
    <>
      <circle cx={190} cy={105} r={96} fill={`url(#${uid}-blue-halo)`} stroke="none" />

      {/* Orbital observatory guide rings */}
      <circle
        cx={190}
        cy={105}
        r={84}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.1}
        strokeWidth={1}
        strokeDasharray="3 6"
      />
      <circle
        cx={190}
        cy={105}
        r={52}
        fill="none"
        stroke={BLUE_GLOW}
        strokeOpacity={0.14}
        strokeWidth={1}
      />

      {/* Mesh links */}
      {edges.map(([a, b, accent]) => {
        const [x1, y1] = nodes[a];
        const [x2, y2] = nodes[b];
        return (
          <line
            key={`${a}-${b}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={accent ? BLUE_GLOW : "currentColor"}
            strokeOpacity={accent ? 0.52 : 0.18}
            strokeWidth={accent ? 1.35 : 1}
          />
        );
      })}

      {/* Browser-tab peer sitting cleanly as an equal member of the swarm (node 4) */}
      <rect
        x={290}
        y={130}
        width={56}
        height={40}
        rx={8}
        fill="hsl(var(--background))"
        stroke="none"
      />
      <AppFrame x={290} y={130} w={56} h={40} rx={8} accent uid={uid}>
        <circle
          cx={318}
          cy={154}
          r={8.5}
          fill={BLUE_GLOW}
          fillOpacity={0.12}
          stroke={BLUE_GLOW}
          strokeOpacity={0.38}
          strokeWidth={1}
        />
        <PeerDot cx={318} cy={154} accent r={3.6} />
      </AppFrame>

      {/* Peer nodes (skip index 4, rendered inside the browser-tab peer above) */}
      {nodes.map(([cx, cy, accent], i) =>
        i === 4 ? null : (
          <PeerDot
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            accent={accent}
            halo={i === 1 || i === 3 || i === 5 || i === 7 || i === 8}
            r={i === 8 ? 4.6 : 3.8}
          />
        ),
      )}
    </>
  );
}

export function SocialAppsFigure({ uid }: { uid: string }) {
  return (
    <>
      <circle cx={190} cy={156} r={86} fill={`url(#${uid}-blue-halo)`} stroke="none" />

      {/* Three distinct competing client apps on the top tier */}
      {/* App 1: Imageboard grid (5chan style) */}
      <AppFrame x={22} y={24} w={96} h={76} rx={9} uid={uid}>
        {[0, 1, 2].map((col) =>
          [0, 1].map((row) => (
            <rect
              key={`${col}-${row}`}
              x={31 + col * 27}
              y={45 + row * 24}
              width={21}
              height={18}
              rx={3}
              fill="currentColor"
              fillOpacity={col === 1 && row === 0 ? 0.14 : 0.06}
              stroke="currentColor"
              strokeOpacity={0.28}
              strokeWidth={1}
            />
          )),
        )}
      </AppFrame>

      {/* App 2: Threaded forum (Seedit style) */}
      <AppFrame x={142} y={24} w={96} h={76} rx={9} uid={uid}>
        {[48, 64, 80].map((y, idx) => (
          <g key={y}>
            <path
              d={`M${153 + idx * 7} ${y + 3}l3-4 3 4`}
              fill="none"
              stroke={idx === 0 ? BLUE_GLOW : "currentColor"}
              strokeOpacity={idx === 0 ? 0.85 : 0.45}
              strokeWidth={1.2}
            />
            <line
              x1={165 + idx * 7}
              y1={y + 1}
              x2={226}
              y2={y + 1}
              stroke="currentColor"
              strokeOpacity={0.42}
              strokeWidth={1.4}
            />
          </g>
        ))}
      </AppFrame>

      {/* App 3: Real-time stream / microblog */}
      <AppFrame x={262} y={24} w={96} h={76} rx={9} uid={uid}>
        {[50, 74].map((y) => (
          <g key={y}>
            <circle
              cx={277}
              cy={y + 3}
              r={5.5}
              fill="currentColor"
              fillOpacity={0.09}
              stroke="currentColor"
              strokeOpacity={0.42}
              strokeWidth={1.1}
            />
            <line
              x1={288}
              y1={y}
              x2={346}
              y2={y}
              stroke="currentColor"
              strokeOpacity={0.45}
              strokeWidth={1.4}
            />
            <line
              x1={288}
              y1={y + 7}
              x2={332}
              y2={y + 7}
              stroke="currentColor"
              strokeOpacity={0.25}
              strokeWidth={1.3}
            />
          </g>
        ))}
      </AppFrame>

      {/* Clean vertical protocol conduits into the shared Bitsocial swarm below */}
      {[70, 190, 310].map((x) => (
        <g key={x}>
          <line
            x1={x}
            y1={100}
            x2={x}
            y2={138}
            stroke={BLUE_GLOW}
            strokeOpacity={0.62}
            strokeWidth={1.4}
            strokeDasharray="3 3"
          />
          <circle cx={x} cy={100} r={2.5} fill={BLUE_GLOW} stroke="none" />
        </g>
      ))}

      {/* Shared decentralized protocol fabric underneath all apps */}
      <rect
        x={44}
        y={138}
        width={292}
        height={48}
        rx={24}
        fill={`url(#${uid}-blue-panel)`}
        stroke={BLUE_GLOW}
        strokeOpacity={0.5}
        strokeWidth={1.3}
      />
      <path
        d="M70 162 L130 150 L190 166 L250 150 L310 162 M130 150 L250 150 M70 162 L190 166 L310 162"
        stroke={BLUE_GLOW}
        strokeOpacity={0.78}
        strokeWidth={1.35}
      />
      {[
        [70, 162],
        [130, 150],
        [190, 166],
        [250, 150],
        [310, 162],
      ].map(([cx, cy], idx) => (
        <PeerDot key={`${cx}-${cy}`} cx={cx} cy={cy} accent halo={idx === 2} r={3.6} />
      ))}
    </>
  );
}

export function NoServersFigure({ uid }: { uid: string }) {
  return (
    <>
      <circle cx={238} cy={106} r={86} fill={`url(#${uid}-blue-halo)`} stroke="none" />

      {/* Left: Retired centralized datacenter rack (dashed + clean cancellation slash) */}
      <g opacity={0.44}>
        <rect
          x={36}
          y={44}
          width={68}
          height={122}
          rx={9}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.25}
          strokeDasharray="4 4"
        />
        {[74, 105, 136].map((y) => (
          <g key={y}>
            <line
              x1={36}
              y1={y}
              x2={104}
              y2={y}
              stroke="currentColor"
              strokeOpacity={0.5}
              strokeWidth={1}
            />
            <circle cx={48} cy={y - 15} r={2} fill="currentColor" stroke="none" />
            <line
              x1={56}
              y1={y - 15}
              x2={92}
              y2={y - 15}
              stroke="currentColor"
              strokeOpacity={0.45}
              strokeWidth={1.3}
            />
          </g>
        ))}
        <circle cx={48} cy={151} r={2} fill="currentColor" stroke="none" />
        <line
          x1={56}
          y1={151}
          x2={92}
          y2={151}
          stroke="currentColor"
          strokeOpacity={0.45}
          strokeWidth={1.3}
        />
      </g>
      {/* Crisp diagonal strike across retired datacenter */}
      <line
        x1={26}
        y1={164}
        x2={114}
        y2={46}
        stroke="currentColor"
        strokeOpacity={0.78}
        strokeWidth={1.7}
      />

      {/* Right: Compact self-hosted consumer node (e.g. home machine / SBC) reaching peers directly */}
      {/* Concentric signal arcs radiating from home node */}
      <circle
        cx={218}
        cy={105}
        r={58}
        fill="none"
        stroke={BLUE_GLOW}
        strokeOpacity={0.18}
        strokeWidth={1}
        strokeDasharray="3 5"
      />
      <circle
        cx={218}
        cy={105}
        r={84}
        fill="none"
        stroke={BLUE_GLOW}
        strokeOpacity={0.1}
        strokeWidth={1}
      />

      {/* Direct peer links from home node */}
      {[
        [324, 52],
        [342, 108],
        [314, 164],
        [176, 40],
        [182, 170],
      ].map(([tx, ty]) => (
        <line
          key={`${tx}-${ty}`}
          x1={218}
          y1={105}
          x2={tx}
          y2={ty}
          stroke={BLUE_GLOW}
          strokeOpacity={0.55}
          strokeWidth={1.35}
        />
      ))}
      {/* Peer-to-peer cross-links so network doesn't depend on one box */}
      <path
        d="M176 40 L324 52 L342 108 L314 164 L182 170"
        stroke={BLUE_CORE}
        strokeOpacity={0.28}
        strokeWidth={1}
        strokeDasharray="3 4"
      />

      {/* Compact consumer hardware node module */}
      <rect
        x={186}
        y={84}
        width={64}
        height={42}
        rx={10}
        fill={`url(#${uid}-blue-panel)`}
        stroke={BLUE_GLOW}
        strokeOpacity={0.92}
        strokeWidth={1.55}
      />
      {/* Hardware vents & glowing status LED */}
      <circle cx={200} cy={105} r={3.5} fill={BLUE_GLOW} stroke="none" />
      <circle cx={200} cy={105} r={7} fill={BLUE_GLOW} fillOpacity={0.2} stroke="none" />
      <path
        d="M214 99h24M214 105h18M214 111h24"
        stroke={BLUE_SOFT}
        strokeOpacity={0.8}
        strokeWidth={1.4}
      />

      {/* Surrounding peer nodes */}
      {[
        [324, 52],
        [342, 108],
        [314, 164],
        [176, 40],
        [182, 170],
      ].map(([cx, cy], i) => (
        <PeerDot key={`${cx}-${cy}`} cx={cx} cy={cy} accent halo={i < 3} r={3.8} />
      ))}
    </>
  );
}

export function NoGlobalBansFigure({ uid }: { uid: string }) {
  const communities = [
    { cx: 74, cy: 138 },
    { cx: 190, cy: 138 },
    { cx: 306, cy: 138 },
  ];

  return (
    <>
      {/* Equal subtle halo behind every sovereign community so none reads as privileged */}
      {communities.map(({ cx, cy }) => (
        <circle
          key={`halo-${cx}`}
          cx={cx}
          cy={cy}
          r={50}
          fill={`url(#${uid}-blue-halo)`}
          stroke="none"
        />
      ))}

      {/* Cancelled top-level global super-admin position */}
      <g opacity={0.45}>
        <circle
          cx={190}
          cy={38}
          r={18}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.25}
          strokeDasharray="3.5 3.5"
        />
        <path
          d="M182 42 L185 33 L190 38 L195 33 L198 42 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.2}
        />
      </g>
      <line
        x1={168}
        y1={56}
        x2={212}
        y2={20}
        stroke="currentColor"
        strokeOpacity={0.82}
        strokeWidth={1.65}
      />

      {/* Horizontal neutral separator showing zero authority flows downward */}
      <line x1={38} y1={74} x2={342} y2={74} stroke={`url(#${uid}-fade-rail)`} strokeWidth={1} />

      {/* Three independent sovereign community hex domains with local shields */}
      {communities.map(({ cx, cy }) => (
        <g key={cx}>
          <path
            d={hexPath(cx, cy, 42)}
            fill={`url(#${uid}-neutral-panel)`}
            stroke="currentColor"
            strokeOpacity={0.34}
            strokeWidth={1.2}
          />
          <path
            d={hexPath(cx, cy, 34)}
            fill="none"
            stroke={BLUE_GLOW}
            strokeOpacity={0.28}
            strokeWidth={1}
            strokeDasharray="3 4"
          />
          {/* Local peer nodes inside the community */}
          <PeerDot cx={cx - 18} cy={cy - 10} muted r={2.5} />
          <PeerDot cx={cx + 18} cy={cy - 10} muted r={2.5} />
          <PeerDot cx={cx} cy={cy + 20} muted r={2.5} />
          {/* Sovereign local moderation shield */}
          <ShieldEmblem cx={cx} cy={cy - 2} scale={1.08} accent />
        </g>
      ))}
    </>
  );
}

export function CryptographicPropertyFigure({ uid }: { uid: string }) {
  return (
    <>
      <circle cx={92} cy={105} r={80} fill={`url(#${uid}-blue-halo)`} stroke="none" />

      {/* Orbital custody ring around the user's private key */}
      <circle
        cx={72}
        cy={105}
        r={38}
        fill="none"
        stroke={BLUE_GLOW}
        strokeOpacity={0.24}
        strokeWidth={1.1}
        strokeDasharray="3 4"
      />
      <circle
        cx={72}
        cy={105}
        r={26}
        fill={BLUE_GLOW}
        fillOpacity={0.08}
        stroke={BLUE_GLOW}
        strokeOpacity={0.42}
        strokeWidth={1.1}
      />

      {/* Precision cryptographic key emblem owned by the user */}
      <CryptoKey x={72} y={105} scale={1.15} accent />

      {/* Cryptographic signature rails branching to both profile and community */}
      <path
        d="M126 105 H162 C188 105 188 60 220 60 H236"
        stroke={`url(#${uid}-blue-line)`}
        strokeWidth={1.65}
      />
      <path
        d="M126 105 H162 C188 105 188 150 220 150 H236"
        stroke={`url(#${uid}-blue-line)`}
        strokeWidth={1.65}
      />
      <PeerDot cx={162} cy={105} accent r={3.6} />

      {/* Owned Asset 1: Cryptographic User Profile */}
      <rect
        x={236}
        y={32}
        width={118}
        height={56}
        rx={11}
        fill={`url(#${uid}-blue-panel)`}
        stroke={BLUE_GLOW}
        strokeOpacity={0.68}
        strokeWidth={1.35}
      />
      <circle
        cx={260}
        cy={60}
        r={11}
        fill={BLUE_GLOW}
        fillOpacity={0.14}
        stroke={BLUE_GLOW}
        strokeOpacity={0.75}
        strokeWidth={1.25}
      />
      <circle cx={260} cy={60} r={3.2} fill={BLUE_GLOW} stroke="none" />
      <path d="M280 54h46M280 64h32" stroke="currentColor" strokeOpacity={0.6} strokeWidth={1.5} />
      <ShieldEmblem cx={338} cy={60} scale={0.72} accent />

      {/* Owned Asset 2: Cryptographic Community Domain */}
      <rect
        x={236}
        y={122}
        width={118}
        height={56}
        rx={11}
        fill={`url(#${uid}-blue-panel)`}
        stroke={BLUE_GLOW}
        strokeOpacity={0.68}
        strokeWidth={1.35}
      />
      <path
        d={hexPath(260, 150, 13)}
        fill={BLUE_GLOW}
        fillOpacity={0.14}
        stroke={BLUE_GLOW}
        strokeOpacity={0.75}
        strokeWidth={1.25}
      />
      <circle cx={256} cy={150} r={2} fill={BLUE_GLOW} stroke="none" />
      <circle cx={264} cy={147} r={2} fill={BLUE_GLOW} stroke="none" />
      <circle cx={263} cy={154} r={2} fill={BLUE_GLOW} stroke="none" />
      <path
        d="M280 144h44M280 154h36"
        stroke="currentColor"
        strokeOpacity={0.6}
        strokeWidth={1.5}
      />
      <ShieldEmblem cx={338} cy={150} scale={0.72} accent />
    </>
  );
}
