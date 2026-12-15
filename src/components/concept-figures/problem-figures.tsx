import {
  Avatar,
  edge,
  face,
  frame,
  line,
  Lock,
  People,
  Plate,
  Seal,
  Servers,
} from "@/components/concept-figures/primitives";

// Keep the platform diagrams neutral. Blue first appears on the protocol side.
export function RentedIdentityFigure() {
  return (
    <>
      <path d="M110 72H209" stroke={line} strokeDasharray="3 5" strokeWidth={1.8} />
      <Seal x={160} y={72} crossed />
      <Plate x={19} y={36} w={94} h={68}>
        <path d="M39 10h16" stroke={edge} strokeWidth={3} />
        <Avatar x={25} y={38} />
        <path d="M51 31h30" strokeWidth={3} />
        <path d="M51 41h22m-22 9h15" stroke={line} strokeWidth={2} />
      </Plate>
      <g stroke={frame}>
        <path d="M206 40v62a42 14 0 0 0 84 0V40" fill={face} />
        <ellipse cx={248} cy={40} rx={42} ry={14} fill={face} />
        <path d="M206 60a42 14 0 0 0 84 0M206 81a42 14 0 0 0 84 0" />
      </g>
      <path d="M218 58v.1m0 21v.1m0 21v.1" strokeWidth={3} />
      <circle cx={282} cy={97} r={25} fill={face} stroke={frame} />
      <Lock x={282} y={97} />
    </>
  );
}

export function SingleOwnerFigure() {
  return (
    <>
      <path
        d="M70 26 124 44M37 72H122M70 118 124 100M250 26 196 44M283 72H198M250 118 196 100"
        stroke={line}
        strokeDasharray="3 5"
        strokeWidth={1.8}
      />
      {[70, 250].map((x) => (
        <g key={x}>
          <Avatar x={x} y={26} />
          <Avatar x={x === 70 ? 37 : 283} y={72} />
          <Avatar x={x} y={118} />
        </g>
      ))}
      <Servers x={160} y={72} />
      <g transform="translate(160 72) scale(1.65)">
        <Seal x={0} y={0} crossed />
      </g>
    </>
  );
}

export function OneRulebookFigure() {
  return (
    <>
      <path
        d="M160 56V88M54 88V80Q54 70 64 70H256Q266 70 266 80V88"
        stroke={line}
        strokeWidth={1.8}
      />
      {[54, 160, 266].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M-6 84 0 90 6 84" strokeWidth={2} />
          <People x={0} y={116} scale={1.05} />
        </g>
      ))}
      <g stroke={frame}>
        <path d="M116 14Q138 7 160 18Q182 7 204 14V54Q182 48 160 58Q138 48 116 54Z" fill={face} />
        <path d="M119 10Q140 5 160 15Q180 5 201 10V49Q180 44 160 54Q140 44 119 49Z" fill={face} />
        <path d="M160 15V54" />
      </g>
      <path
        d="M128 20q10-1 22 3m-22 6q10-1 22 3m-22 6q6-1 13 1M170 23q12-4 22-3m-22 12q12-4 22-3m-22 12 14-3"
        strokeWidth={2}
      />
    </>
  );
}
