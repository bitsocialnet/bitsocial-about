import {
  AppFrame,
  BLUE_CORE,
  BLUE_GLOW,
  BLUE_SOFT,
  CornerTicks,
  CryptoKey,
  LockGlyph,
  PeerDot,
} from "@/components/concept-figures/primitives";

/**
 * Browser P2P schematics: 420×184 wide architectural headers for the 2-column showcase.
 * Technically accurate to Bitsocial's browser Helia node over encrypted Secure WebSocket links.
 */

export function BrowserNodeFigure({ uid }: { uid: string }) {
  return (
    <>
      <CornerTicks w={420} h={184} pad={12} />
      <circle cx={126} cy={98} r={78} fill={`url(#${uid}-blue-halo)`} stroke="none" />

      {/* Direct encrypted P2P channels exiting browser port vertex (198, 98) to remote peers */}
      <path
        d="M198 94 C244 94 260 45 306 45"
        stroke={BLUE_GLOW}
        strokeOpacity={0.72}
        strokeWidth={1.5}
      />
      <path d="M198 98 H326" stroke={`url(#${uid}-blue-line)`} strokeWidth={1.65} />
      <path
        d="M198 102 C244 102 260 146 306 146"
        stroke={BLUE_GLOW}
        strokeOpacity={0.72}
        strokeWidth={1.5}
      />
      {/* Peer-to-peer cross links between remote peers */}
      <path
        d="M332 62 L352 80 M352 116 L332 130"
        stroke={BLUE_CORE}
        strokeOpacity={0.34}
        strokeWidth={1.1}
        strokeDasharray="3 3"
      />

      {/* Mid-channel encryption lock badge (encrypted transport, no middleman server) */}
      <circle
        cx={256}
        cy={98}
        r={12}
        fill="hsl(var(--background))"
        stroke={BLUE_GLOW}
        strokeOpacity={0.48}
        strokeWidth={1.1}
      />
      <LockGlyph cx={256} cy={98} scale={0.72} accent />

      {/* Browser window containing an embedded live Helia peer node */}
      <AppFrame x={34} y={32} w={164} h={124} rx={11} accent uid={uid}>
        {/* Address bar pill inside chrome */}
        <rect
          x={64}
          y={36}
          width={86}
          height={6}
          rx={3}
          fill={BLUE_GLOW}
          fillOpacity={0.18}
          stroke="none"
        />

        {/* Embedded Helia P2P node core inside the browser tab */}
        <circle
          cx={116}
          cy={100}
          r={34}
          fill="none"
          stroke={BLUE_GLOW}
          strokeOpacity={0.22}
          strokeWidth={1}
          strokeDasharray="3 4"
        />
        <circle
          cx={116}
          cy={100}
          r={21}
          fill={BLUE_GLOW}
          fillOpacity={0.12}
          stroke={BLUE_GLOW}
          strokeOpacity={0.55}
          strokeWidth={1.25}
        />
        {/* Internal local peer constellation spokes + bus to port vertex */}
        <path
          d="M116 79 V121 M95 100 H137 M101 85 L131 115 M131 85 L101 115"
          stroke={BLUE_SOFT}
          strokeOpacity={0.38}
          strokeWidth={1}
        />
        <line
          x1={137}
          y1={100}
          x2={198}
          y2={98}
          stroke={BLUE_GLOW}
          strokeOpacity={0.62}
          strokeWidth={1.35}
        />
        <PeerDot cx={116} cy={100} accent halo r={5.5} />
        <PeerDot cx={198} cy={98} accent r={3.6} />
      </AppFrame>

      {/* Remote Desktop Node */}
      <g>
        <rect
          x={306}
          y={28}
          width={52}
          height={34}
          rx={6}
          fill={`url(#${uid}-neutral-panel)`}
          stroke="currentColor"
          strokeOpacity={0.55}
          strokeWidth={1.25}
        />
        <line
          x1={318}
          y1={66}
          x2={346}
          y2={66}
          stroke="currentColor"
          strokeOpacity={0.45}
          strokeWidth={1.4}
        />
        <PeerDot cx={332} cy={45} accent r={3.4} />
      </g>

      {/* Remote CLI / Daemon Node */}
      <g>
        <rect
          x={326}
          y={80}
          width={56}
          height={36}
          rx={6}
          fill={`url(#${uid}-neutral-panel)`}
          stroke="currentColor"
          strokeOpacity={0.55}
          strokeWidth={1.25}
        />
        <path
          d="M336 94 l5 4 -5 4 M345 102 h10"
          stroke={BLUE_GLOW}
          strokeOpacity={0.85}
          strokeWidth={1.35}
        />
        <PeerDot cx={370} cy={98} accent r={3} />
      </g>

      {/* Remote Swarm Peer Node */}
      <g>
        <rect
          x={306}
          y={130}
          width={52}
          height={32}
          rx={6}
          fill={`url(#${uid}-neutral-panel)`}
          stroke="currentColor"
          strokeOpacity={0.55}
          strokeWidth={1.25}
        />
        <path
          d="M316 144h18M316 151h12"
          stroke="currentColor"
          strokeOpacity={0.35}
          strokeWidth={1.3}
        />
        <PeerDot cx={344} cy={146} accent r={3.2} />
      </g>
    </>
  );
}

export function BrowserUnstoppableFigure({ uid }: { uid: string }) {
  const swarm: Array<[number, number]> = [
    [282, 54],
    [340, 38],
    [382, 76],
    [364, 134],
    [300, 146],
    [328, 92],
  ];

  const swarmEdges: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 0],
    [0, 5],
    [1, 5],
    [2, 5],
    [3, 5],
    [4, 5],
  ];

  return (
    <>
      <CornerTicks w={420} h={184} pad={12} />
      <circle cx={332} cy={92} r={82} fill={`url(#${uid}-blue-halo)`} stroke="none" />

      {/* Mirror 1: Active web domain */}
      <AppFrame x={26} y={22} w={84} h={38} rx={7} uid={uid}>
        <path d="M36 44h38M36 51h24" stroke="currentColor" strokeOpacity={0.42} strokeWidth={1.3} />
        <PeerDot cx={98} cy={46} accent r={2.8} />
      </AppFrame>

      {/* Mirror 2: Severed / taken-down host */}
      <AppFrame x={26} y={73} w={84} h={38} rx={7} dashed muted uid={uid}>
        <path
          d="M62 88l10 10M72 88l-10 10"
          stroke="currentColor"
          strokeOpacity={0.78}
          strokeWidth={1.45}
        />
      </AppFrame>

      {/* Mirror 3: Local desktop / alternate mirror active */}
      <AppFrame x={26} y={124} w={84} h={38} rx={7} uid={uid}>
        <path
          d="M36 146h34M36 153h28"
          stroke="currentColor"
          strokeOpacity={0.42}
          strokeWidth={1.3}
        />
        <PeerDot cx={98} cy={148} accent r={2.8} />
      </AppFrame>

      {/* Surviving mirrors route seamlessly to the exact same live swarm */}
      <path
        d="M110 41 C166 41 214 54 282 54"
        stroke={BLUE_GLOW}
        strokeOpacity={0.82}
        strokeWidth={1.55}
      />
      <path
        d="M110 143 C166 143 224 146 300 146"
        stroke={BLUE_GLOW}
        strokeOpacity={0.82}
        strokeWidth={1.55}
      />
      {/* Severed path from middle mirror */}
      <path
        d="M110 92 H148"
        stroke="currentColor"
        strokeOpacity={0.28}
        strokeWidth={1.2}
        strokeDasharray="3 4"
      />
      <path d="M148 86 V98" stroke="currentColor" strokeOpacity={0.5} strokeWidth={1.4} />

      {/* Local user cryptographic key held independent of any host */}
      <g transform="translate(174 92)">
        <circle
          cx={16}
          cy={0}
          r={24}
          fill={BLUE_GLOW}
          fillOpacity={0.09}
          stroke={BLUE_GLOW}
          strokeOpacity={0.42}
          strokeWidth={1.1}
          strokeDasharray="2.5 3.5"
        />
        <CryptoKey x={2} y={0} scale={0.82} accent />
      </g>

      {/* Resilient live P2P swarm on the right */}
      {swarmEdges.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          x1={swarm[a][0]}
          y1={swarm[a][1]}
          x2={swarm[b][0]}
          y2={swarm[b][1]}
          stroke={BLUE_GLOW}
          strokeOpacity={0.55}
          strokeWidth={1.35}
        />
      ))}
      {swarm.map(([cx, cy], idx) => (
        <PeerDot
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          accent
          halo={idx === 5 || idx === 0 || idx === 4}
          r={4}
        />
      ))}
    </>
  );
}
