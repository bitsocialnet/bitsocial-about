import {
  Browser,
  edge,
  face,
  frame,
  line,
  Peer,
  Plate,
  Seal,
  Shield,
  signal,
  tint,
} from "@/components/concept-figures/primitives";

export function CommunityRulesFigure() {
  return (
    <>
      {[24, 54, 36].map((setting, i) => (
        <Plate key={setting} x={15 + i * 104} y={31} w={82} h={81}>
          <Shield x={41} y={1} />
          <path d="M15 40H67M15 60H67" stroke={line} strokeWidth={2} />
          <circle cx={setting} cy={40} r={6} fill={tint} stroke={signal} strokeWidth={2} />
          <circle cx={82 - setting} cy={60} r={6} fill={tint} stroke={signal} strokeWidth={2} />
        </Plate>
      ))}
    </>
  );
}

export function AppFiltersFigure() {
  return (
    <>
      <path
        d="M35 23v30M115 23v30M75 86v14q0 13 13 13h24c38 0 24-58 67-58h22M112 113c38 0 24-25 67-25h22"
        stroke={signal}
        strokeWidth={1.8}
      />
      <Peer x={35} y={23} r={10} />
      <Seal x={75} y={23} crossed />
      <Peer x={115} y={23} r={10} />
      <path d="M25 47H125V56L86 85V100H64V85L25 56Z" fill={tint} stroke={signal} />
      <path d="M40 56h70" stroke={signal} strokeWidth={2} />
      <Browser x={195} y={18} w={107} h={93}>
        {[37, 70].map((y) => (
          <g key={y}>
            <Peer x={19} y={y} r={7} />
            <path d={`M35 ${y}h34`} stroke={line} strokeWidth={2.5} />
            <path d={`M79 ${y}l5 5 9-10`} stroke={signal} strokeWidth={2} />
          </g>
        ))}
      </Browser>
    </>
  );
}

export function TextOnlyFigure() {
  return (
    <>
      <path d="M169 8v116" stroke={line} strokeDasharray="4 6" />
      <Plate x={15} y={14} w={106} h={100}>
        <path d="M17 20h63" strokeWidth={3.5} />
        <path d="M17 34h72m-72 12h49" stroke={line} strokeWidth={2.5} />
        <g stroke={signal} strokeWidth={2} transform="translate(32 74) rotate(-35)">
          <path d="M-4 -7h-7a7 7 0 0 0 0 14h7M4 -7h7a7 7 0 0 1 0 14H4M-8 0H8" />
        </g>
        <path d="M59 71h28m-28 8h28" stroke={signal} strokeWidth={2} />
      </Plate>
      <path d="M121 88h20c24 0 29-38 53-38h14m-8-8 8 8-8 8" stroke={signal} strokeWidth={2} />
      <rect x={220} y={16} width={82} height={62} rx={8} fill={face} stroke={frame} />
      <circle cx={241} cy={34} r={7} fill={edge} stroke="none" />
      <path d="M228 64l18-16 12 11 18-22 18 21" stroke={line} strokeWidth={2} />
      <rect x={206} y={65} width={66} height={48} rx={8} stroke={signal} fill={tint} />
      <path d="M232 79l17 10-17 10z" fill={signal} stroke={signal} />
    </>
  );
}
