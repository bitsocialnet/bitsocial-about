import {
  Avatar,
  edge,
  face,
  frame,
  line,
  Peer,
  Planet,
  Plate,
  Seal,
  signal,
  tint,
} from "@/components/concept-figures/primitives";

function Coin({ x, y, r = 20 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={face} stroke={frame} strokeWidth={1.5} />
      <circle r={r * 0.74} stroke={edge} strokeWidth={1.5} />
      <Planet x={0} y={0} size={r * 1.05} />
    </g>
  );
}

/** A post goes straight from one person to the network, with no coin on the way. */
export function FreeNetworkFigure() {
  return (
    <>
      <path d="M65 92H205" stroke={signal} strokeWidth={1.8} />
      <path d="M205 92 246 52 291 72 280 118 205 92M246 52 280 118" stroke={signal} />
      <Avatar x={45} y={92} r={20} accent />
      <Plate x={104} y={72} w={56} h={40} radius={8}>
        <path d="M11 14h26" strokeWidth={2.5} />
        <path d="M11 23h34m-34 8h22" stroke={line} strokeWidth={2} />
      </Plate>
      <Peer x={205} y={92} />
      <Peer x={246} y={52} />
      <Peer x={291} y={72} />
      <Peer x={280} y={118} />
      <Coin x={132} y={33} r={19} />
      <path d="M115 50 149 16" strokeWidth={2.2} />
    </>
  );
}

/** Three providers offer the same service. One is in use and the others are one switch away. */
export function CompetingServicesFigure() {
  return (
    <>
      <path
        d="M94 72C140 72 132 27 180 27M94 72C140 72 132 117 180 117"
        stroke={line}
        strokeDasharray="3 5"
      />
      <path d="M94 72H180" stroke={signal} strokeWidth={2} />
      <Avatar x={68} y={72} r={26} accent />
      {[27, 72, 117].map((y) => {
        const active = y === 72;
        return (
          <g key={y} transform={`translate(180 ${y - 17})`}>
            <rect
              width={96}
              height={34}
              rx={9}
              fill={active ? tint : face}
              stroke={active ? signal : frame}
              strokeWidth={1.5}
            />
            <circle cx={18} cy={17} r={5} fill={active ? signal : edge} stroke="none" />
            <path d="M32 13h24" strokeWidth={2.5} />
            <path d="M32 22h16" stroke={line} strokeWidth={2} />
            <circle cx={78} cy={17} r={6} stroke={active ? signal : line} />
            {active ? <circle cx={78} cy={17} r={2.8} fill={signal} stroke="none" /> : null}
          </g>
        );
      })}
    </>
  );
}

/** The network is complete by itself. The token only hangs off it by a dashed line. */
export function OptionalTokenFigure() {
  return (
    <>
      <path d="M182 72H224" stroke={line} strokeDasharray="3 5" strokeWidth={1.8} />
      <path
        d="M70 30H140L182 72 140 114H70L28 72 70 30 105 72 140 30M28 72H182M70 114 105 72 140 114"
        stroke={signal}
      />
      {[
        [70, 30],
        [140, 30],
        [28, 72],
        [105, 72],
        [182, 72],
        [70, 114],
        [140, 114],
      ].map(([x, y]) => (
        <Peer key={`${x}-${y}`} x={x} y={y} />
      ))}
      <Coin x={254} y={72} r={29} />
      <Seal x={281} y={97} />
    </>
  );
}
