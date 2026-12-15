import {
  Avatar,
  blue,
  Browser,
  edge,
  face,
  line,
  Peer,
  Planet,
  Plate,
  Seal,
  signal,
  tint,
} from "@/components/concept-figures/primitives";

export function PlanBoardsFigure() {
  return (
    <>
      <path d="M103 134V183H297V134" stroke={signal} strokeWidth={3} />
      {[103, 200, 297].map((x) => (
        <Peer key={x} x={x} y={183} r={10} />
      ))}
      <Browser x={17} y={21} w={172} h={124}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i} transform={`translate(${14 + (i % 3) * 50} ${31 + Math.floor(i / 3) * 47})`}>
            <rect
              width={43}
              height={29}
              rx={4}
              fill={i === 1 || i === 3 ? blue : tint}
              stroke="none"
            />
            {i === 1 || i === 3 ? (
              <path d="M18 8l11 6-11 7z" fill="white" stroke="white" />
            ) : (
              <g stroke={signal}>
                <path d="M5 23l9-10 7 7 8-11 9 14" />
                <circle cx={9} cy={7} r={2} fill={signal} />
              </g>
            )}
            <path d="M3 36h26" stroke={line} strokeWidth={3} />
          </g>
        ))}
      </Browser>
      <Browser x={211} y={21} w={172} h={124}>
        <path d="M24 42V89q0 13 13 13h10M24 60q0 12 13 12h10" stroke={line} />
        {[40, 72, 104].map((y) => (
          <g key={y} transform={`translate(${y === 40 ? 24 : 47} ${y})`}>
            <Avatar x={0} y={0} r={11} accent={y === 40} />
            <path d="M20 -4h81" strokeWidth={5} />
            <path d="M20 6h49" stroke={line} strokeWidth={3} />
          </g>
        ))}
      </Browser>
    </>
  );
}

export function PlanFeedFigure() {
  return (
    <>
      <path d="M45 43H142M45 179H142M255 109H355" stroke={signal} strokeWidth={2.5} />
      <Avatar x={45} y={43} r={25} />
      <Avatar x={45} y={179} r={25} />
      <Avatar x={355} y={109} r={25} accent />
      <Plate x={106} y={10} w={188} h={196} radius={15}>
        <path d="M12 65h164M12 131h164" stroke={edge} />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(0 ${i * 66})`}>
            <Avatar x={28} y={26} r={14} accent={i === 1} />
            <path d="M55 16h48" strokeWidth={6} />
            <path d={`M55 29h111M55 39h${i === 1 ? 65 : 87}`} stroke={line} strokeWidth={3} />
            <g transform="translate(55 52)" strokeWidth={1.8}>
              <path d="M0 0a6 5 0 1 1 12 0q0 5-7 5L1 7l1-3Q0 3 0 0" stroke={line} />
              <path
                d="M46 -5h-9q-3 0-3 3v4m9-10 3 3-3 3M36 5h9q3 0 3-3v-4m-9 10-3-3 3-3"
                stroke={i === 0 ? signal : line}
              />
              <path
                d="M77 6l-6-6c-4-5 3-9 6-4 3-5 10-1 6 4z"
                stroke={i === 1 ? signal : line}
                fill={i === 1 ? blue : "none"}
              />
            </g>
          </g>
        ))}
      </Plate>
    </>
  );
}

export function PlanChainFigure() {
  return (
    <>
      <path
        d="M77 80V164M200 80V164M323 80V164"
        stroke={signal}
        strokeDasharray="5 7"
        strokeWidth={2.5}
      />
      <path d="M77 65H323" stroke={signal} strokeWidth={4} />
      {[77, 200, 323].map((x) => (
        <g key={x} transform={`translate(${x} 64)`} stroke={signal}>
          <path d="M-42 -23 0 -47 42 -23V24L0 48-42 24Z" fill={blue} />
          <path d="M0 0 42 -23V24L0 48Z" fill="#103caa" fillOpacity={0.65} />
          <path d="M-42 -23 0 -47 42 -23 0 1Z" fill={tint} />
          <path d="M-41 -22 0 1 41 -22M0 1V47" stroke="#acd7ff" />
          <path d="M-31 -2l19 11m-19 0 12 7" stroke="white" strokeWidth={3} />
        </g>
      ))}
      <Plate x={35} y={148} w={330} h={43}>
        <path d="M26 22H124M206 22H304" stroke={line} />
        <Peer x={42} y={22} />
        <Peer x={288} y={22} />
        <circle cx={165} cy={22} r={33} fill={face} stroke={line} />
        <g transform="translate(165 22)" stroke="none">
          <path d="M0 -23 14 0 0 8-14 0Z M-14 5 0 13 14 5 0 24Z" fill="currentColor" />
          <path d="M0 -23V8L-14 0Z M0 13V24L-14 5Z" fill={line} />
        </g>
      </Plate>
    </>
  );
}

export function PlanProvidersFigure() {
  return (
    <>
      <path d="M72 110H140" stroke={signal} strokeWidth={3} />
      <path
        d="M140 110V51Q140 31 160 31H245M140 110V170Q140 190 160 190H245M140 110L167 137H245"
        stroke={line}
        strokeDasharray="4 7"
      />
      <path d="M140 110L166 84H245" stroke={signal} strokeWidth={4} />
      <Peer x={140} y={110} r={10} />
      <Avatar x={67} y={110} r={38} accent />
      {[31, 84, 137, 190].map((y, i) => (
        <g key={y} transform={`translate(225 ${y})`}>
          <rect
            x={0}
            y={-19}
            width={152}
            height={38}
            rx={10}
            stroke={i === 1 ? signal : line}
            fill={i === 1 ? tint : face}
            strokeWidth={i === 1 ? 3 : 2}
          />
          <g transform="translate(22 0)" fill={i === 1 ? blue : line} stroke="none">
            {i === 0 && <circle r={9} />}
            {i === 1 && <path d="M0 -11 10 -5V5L0 11-10 5V-5Z" />}
            {i === 2 && <path d="M0 -11 11 9H-11Z" />}
            {i === 3 && <rect x={-9} y={-9} width={18} height={18} rx={3} />}
          </g>
          <path
            d={`M45 -5h${i % 2 ? 51 : 62}M45 6h35`}
            stroke={i === 1 ? signal : line}
            strokeWidth={4}
          />
          {i === 1 ? <Seal x={129} y={0} /> : <circle cx={129} r={8} stroke={line} />}
        </g>
      ))}
    </>
  );
}

export function PlanAllFigure() {
  return (
    <>
      <path d="M39 133 100 65 200 38 300 65 361 133" stroke={line} strokeDasharray="4 7" />
      <path
        d="M39 133C82 195 111 157 157 157M100 65C100 114 111 126 157 157M200 38V137M300 65C300 114 289 126 243 157M361 133C318 195 289 157 243 157"
        stroke={signal}
        strokeWidth={2.5}
      />
      <Peer x={82} y={164} r={6} />
      <Peer x={116} y={122} r={6} />
      <Peer x={200} y={86} r={6} />
      <Peer x={284} y={122} r={6} />
      <Peer x={318} y={164} r={6} />
      <Planet x={200} y={157} size={119} />
      <Plate x={10} y={103} w={58} h={54} radius={14}>
        <path d="M21 13l22 14-22 14z" stroke={signal} fill={blue} />
      </Plate>
      <Plate x={71} y={35} w={58} h={54} radius={14}>
        <path d="M16 33l20-20 7 7-20 20-10 3z" stroke={signal} fill={blue} />
        <path d="M32 18l6 6" stroke="white" />
        <path d="M32 42h13" stroke={line} strokeWidth={3} />
      </Plate>
      <Plate x={171} y={8} w={58} h={54} radius={14}>
        <path d="M17 39V29M29 39V20M41 39V12" stroke={signal} strokeWidth={7} />
      </Plate>
      <Plate x={271} y={35} w={58} h={54} radius={14}>
        <path
          d="M12 20q0-7 7-7h20q7 0 7 7v10q0 7-7 7H26l-9 7v-7q-5 0-5-7z"
          stroke={signal}
          fill={blue}
        />
        <path d="M21 25h.1m8 0h.1m8 0h.1" stroke="white" strokeWidth={4} />
      </Plate>
      <Plate x={332} y={103} w={58} h={54} radius={14}>
        <Avatar x={29} y={27} r={17} accent />
      </Plate>
    </>
  );
}
