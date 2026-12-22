import { Community, line, PowerSwitch } from "@/components/concept-figures/primitives";

// Blue is reserved here for whoever can turn a community off, on Bitsocial as on the others.
type Spot = readonly [x: number, y: number];

function Links({ d }: { d: string }) {
  return <path d={d} stroke={line} strokeWidth={1.4} />;
}

function Communities({ at }: { at: readonly Spot[] }) {
  return at.map(([x, y]) => <Community key={`${x} ${y}`} x={x} y={y} />);
}

function Switches({ at, r }: { at: readonly Spot[]; r: number }) {
  return at.map(([x, y]) => <PowerSwitch key={`${x} ${y}`} x={x} y={y} r={r} />);
}

function star([cx, cy]: Spot, ends: readonly Spot[]) {
  return ends.map(([x, y]) => `M${cx} ${cy}L${x} ${y}`).join("");
}

const INSTANCES: readonly (readonly [server: Spot, communities: readonly Spot[]])[] = [
  [
    [66, 48],
    [
      [24, 20],
      [20, 72],
    ],
  ],
  [
    [174, 48],
    [
      [216, 20],
      [220, 72],
    ],
  ],
  [
    [120, 112],
    [
      [72, 138],
      [168, 138],
    ],
  ],
];

export function FediverseFigure() {
  return (
    <>
      <Links
        d={`M66 48H174L120 112Z${INSTANCES.map(([server, ends]) => star(server, ends)).join("")}`}
      />
      <Communities at={INSTANCES.flatMap(([, communities]) => communities)} />
      <Switches at={INSTANCES.map(([server]) => server)} r={17} />
    </>
  );
}

const AROUND_INDEX: readonly Spot[] = [
  [120, 18],
  [188, 34],
  [218, 80],
  [188, 126],
  [120, 142],
  [52, 126],
  [22, 80],
  [52, 34],
];

export function BlueskyFigure() {
  return (
    <>
      <Links d={star([120, 80], AROUND_INDEX)} />
      <Communities at={AROUND_INDEX} />
      <PowerSwitch x={120} y={80} r={29} />
    </>
  );
}

const NOSTR_COMMUNITIES: readonly Spot[] = [20, 60, 100, 140].flatMap((y): Spot[] => [
  [24, y],
  [216, y],
]);

export function NostrFigure() {
  return (
    <>
      <Links
        d={NOSTR_COMMUNITIES.map((spot) =>
          star(
            spot,
            [24, 80, 136].filter((y) => Math.abs(y - spot[1]) < 70).map((y): Spot => [120, y]),
          ),
        ).join("")}
      />
      <Communities at={NOSTR_COMMUNITIES} />
      <Switches
        at={[
          [120, 24],
          [120, 80],
          [120, 136],
        ]}
        r={17}
      />
    </>
  );
}

const APPROVED_SERVERS: readonly Spot[] = [
  [120, 42],
  [158, 61],
  [158, 99],
  [120, 118],
  [82, 99],
  [82, 61],
];
const AROUND_SERVERS: readonly Spot[] = [
  [120, 13],
  [212, 34],
  [212, 126],
  [120, 147],
  [28, 126],
  [28, 34],
];

export function FarcasterFigure() {
  return (
    <>
      <Links
        d={`M${APPROVED_SERVERS.map((spot) => spot.join(" ")).join("L")}Z${star([120, 80], APPROVED_SERVERS)}${APPROVED_SERVERS.map(
          (server, i) => star(server, AROUND_SERVERS.slice(i, i + 1)),
        ).join("")}`}
      />
      <Communities at={AROUND_SERVERS} />
      <Switches at={APPROVED_SERVERS} r={10} />
      <PowerSwitch x={120} y={80} r={17} />
    </>
  );
}

const PEER_COMMUNITIES: readonly Spot[] = [
  [80, 28],
  [160, 28],
  [36, 80],
  [120, 80],
  [204, 80],
  [80, 132],
  [160, 132],
];

export function BitsocialFigure() {
  return (
    <>
      <Links d="M80 28H160L204 80 160 132H80L36 80ZM36 80H204M80 28 160 132M160 28 80 132" />
      {PEER_COMMUNITIES.map(([x, y]) => (
        <g key={`${x} ${y}`}>
          <Community x={x} y={y} r={18} />
          <PowerSwitch x={x + 14} y={y + 12} r={10.5} />
        </g>
      ))}
    </>
  );
}
