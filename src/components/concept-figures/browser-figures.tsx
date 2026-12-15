import {
  Browser,
  edge,
  face,
  frame,
  Key,
  line,
  Lock,
  Peer,
  Planet,
  Plate,
  signal,
  tint,
} from "@/components/concept-figures/primitives";

export function BrowserNodeFigure() {
  return (
    <>
      <path
        d="M169 92H257C287 92 275 42 309 42H343M257 92C287 92 275 142 309 142H343"
        stroke={signal}
        strokeWidth={2}
      />
      <Browser x={21} y={23} w={159} h={134}>
        <rect x={43} y={7} width={104} height={4} rx={2} fill={edge} stroke="none" />
        <Planet x={79.5} y={76} size={99} />
      </Browser>
      <Lock x={222} y={92} accent />
      <path d="M353 68v12m-19 0h38" stroke={line} strokeWidth={2.5} />
      <Plate x={310} y={14} w={86} h={53} radius={7}>
        <Peer x={43} y={26} r={15} />
      </Plate>
      <Plate x={310} y={111} w={86} h={55} radius={7}>
        <path d="M13 19l9 9-9 9m16 0h11" strokeWidth={2.5} />
        <Peer x={61} y={28} r={12} />
      </Plate>
    </>
  );
}

export function BrowserUnstoppableFigure() {
  return (
    <>
      <path
        d="M62 92C103 92 89 30 131 30H249C276 30 268 49 302 49M62 92C103 92 89 154 131 154H249C276 154 268 135 302 135"
        stroke={signal}
        strokeWidth={2}
      />
      <path d="M91 92H264" stroke={line} strokeDasharray="3 5" />
      <circle cx={57} cy={92} r={39} fill={tint} stroke={signal} />
      <Key x={57} y={92} scale={0.72} />
      {[8, 70, 132].map((y) => (
        <g key={y} transform={`translate(134 ${y})`}>
          <rect width={86} height={44} rx={7} fill={face} stroke={frame} />
          <path d="M1 13h84" stroke={edge} />
          <path d="M9 7h.1m7 0h.1m7 0h.1" stroke={line} strokeWidth={2} />
          {y === 70 ? (
            <path d="M36 21l14 14m0-14L36 35" stroke="currentColor" strokeWidth={2.5} />
          ) : (
            <path d="M32 28l7 7 15-15" stroke={signal} strokeWidth={2.5} />
          )}
        </g>
      ))}
      <path d="M302 49 358 22 390 92 358 162 302 135Z" fill={tint} stroke={signal} />
      <path d="M302 49 347 92 302 135M358 22 347 92 358 162M347 92H390" stroke={signal} />
      <Peer x={302} y={49} r={10} />
      <Peer x={302} y={135} r={10} />
      <Peer x={358} y={22} />
      <Peer x={358} y={162} />
      <Peer x={390} y={92} />
      <Peer x={347} y={92} r={10} />
    </>
  );
}
