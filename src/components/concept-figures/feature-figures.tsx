import {
  Avatar,
  Browser,
  edge,
  face,
  frame,
  Key,
  line,
  Peer,
  People,
  Plate,
  Seal,
  Servers,
  Shield,
  signal,
  tint,
} from "@/components/concept-figures/primitives";

export function OpenSourceFigure() {
  return (
    <>
      <path
        d="M133 104H313M192 104C235 104 214 40 260 40H298M192 104C235 104 214 168 260 168H298"
        stroke={signal}
        strokeWidth={2}
      />
      <Browser x={15} y={34} w={147} h={138}>
        <g strokeWidth={3.5}>
          <path d="M52 42L35 57l17 15M95 42l17 15-17 15" />
          <path d="M80 36L67 78" stroke={signal} />
        </g>
        <g strokeWidth={3}>
          <path d="M23 95H47M61 108H91M99 95h24" stroke={signal} />
          <path d="M58 95h30m-51 13h13m-27 13h40" stroke={line} />
          <path d="M102 108h11" stroke={edge} />
        </g>
      </Browser>
      <Peer x={192} y={104} r={10} />
      <path d="M242 104h.1M262 40h.1M262 168h.1" stroke={signal} strokeWidth={9} />
      <g stroke={signal}>
        <circle cx={309} cy={40} r={21} fill={tint} />
        <rect x={293} y={79} width={70} height={50} rx={10} fill={tint} />
        <circle cx={309} cy={168} r={21} fill={tint} />
        <path d="M309 32v16M301 40h16M301 170l10-10 6 6-10 10-8 2z" strokeWidth={2} />
        <path d="M311 95l10 9-10 9m16 0h15" stroke={signal} strokeWidth={2.5} />
      </g>
    </>
  );
}

export function PeerToPeerFigure() {
  return (
    <>
      <path
        d="M52 105 140 43H240L328 105 240 167H140ZM140 43V167L240 43V167"
        stroke={signal}
        strokeWidth={1.8}
      />
      <Browser x={16} y={71} w={72} h={64}>
        <Peer x={36} y={41} r={12} />
      </Browser>
      <Plate x={304} y={64} w={48} h={78}>
        <path d="M17 9h14m-15 60h16" stroke={line} strokeWidth={2} />
        <Peer x={24} y={39} r={12} />
      </Plate>
      {[140, 240].map((x) => (
        <g key={x}>
          <Plate x={x - 32} y={19} w={64} h={45} radius={7}>
            <Peer x={32} y={22} r={12} />
          </Plate>
          <path d={`M${x - 37} 65h74l-4 5h-66z`} fill={face} stroke={frame} />
          <Plate x={x - 32} y={143} w={64} h={45} radius={7}>
            <Peer x={32} y={22} r={12} />
          </Plate>
          <path d={`M${x} 189v9m-16 0h32`} stroke={line} strokeWidth={2.5} />
        </g>
      ))}
    </>
  );
}

export function SocialAppsFigure() {
  return (
    <>
      <path d="M69 110v46M190 110v46M311 110v46" stroke={signal} strokeWidth={1.8} />
      <path d="M69 156L129 186H251L311 156Z" fill={tint} stroke={signal} strokeWidth={1.8} />
      <path d="M129 186 190 156 251 186" stroke={signal} strokeWidth={1.8} />
      {[69, 190, 311].map((x) => (
        <Peer key={x} x={x} y={156} r={10} />
      ))}
      <Peer x={129} y={186} />
      <Peer x={251} y={186} />
      <Browser x={15} y={16} w={108} h={94}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect
            key={i}
            x={12 + (i % 3) * 30}
            y={30 + Math.floor(i / 3) * 29}
            width={24}
            height={23}
            rx={4}
            fill={i === 1 || i === 3 ? signal : edge}
            stroke="none"
          />
        ))}
      </Browser>
      <Browser x={136} y={16} w={108} h={94}>
        <path
          d="M13 37q0-8 8-8h41q8 0 8 8v10q0 8-8 8H32L20 65V55q-7 0-7-8z"
          fill={tint}
          stroke={signal}
        />
        <path
          d="M77 46h11q7 0 7 7v14q0 7-7 7v10L76 74H52q-7 0-7-7v-5"
          stroke={line}
          strokeWidth={2}
        />
        <path d="M27 42h.1m13 0h.1m13 0h.1" stroke={signal} strokeWidth={3} />
      </Browser>
      <Browser x={257} y={16} w={108} h={94}>
        {[40, 72].map((y) => (
          <g key={y}>
            <Avatar x={22} y={y} r={11} accent={y === 40} />
            <path d={`M43 ${y - 5}h49`} strokeWidth={3} />
            <path d={`M43 ${y + 5}h31`} stroke={line} strokeWidth={2.5} />
          </g>
        ))}
      </Browser>
    </>
  );
}

export function NoServersFigure() {
  return (
    <>
      <g opacity={0.8}>
        <Servers x={78} y={105} />
        <circle cx={78} cy={105} r={63} stroke={line} strokeWidth={2} />
        <path d="M34 149l88-88" stroke={face} strokeWidth={8} />
        <path d="M34 149l88-88" strokeWidth={3} />
      </g>
      <path d="M159 105h27m-11-11 11 11-11 11" stroke={line} strokeWidth={2} />
      <path
        d="M284 24 217 66V148L284 189 351 148V66Z"
        fill={tint}
        fillOpacity={0.45}
        stroke={signal}
        strokeWidth={1.8}
      />
      <path
        d="M217 66l67 41 67-41M284 24v165M217 148l67-41 67 41"
        stroke={signal}
        strokeWidth={1.8}
      />
      {[217, 351].map((x) => (
        <g key={x}>
          <Peer x={x} y={66} />
          <Peer x={x} y={148} />
        </g>
      ))}
      <Peer x={284} y={24} />
      <Peer x={284} y={189} />
      <path d="M245 95v46h78V95" fill={face} stroke={signal} strokeWidth={2} />
      <path d="M236 103l48-42 48 42" fill={face} stroke={signal} strokeWidth={2.5} />
      <rect x={260} y={105} width={48} height={23} rx={6} fill={tint} stroke={signal} />
      <path d="M270 116h.1m12 0h15" stroke={signal} strokeWidth={2.5} />
    </>
  );
}

export function NoGlobalBansFigure() {
  return (
    <>
      <g stroke={line} strokeWidth={2}>
        <path d="M165 35l14 10 11-19 11 19 14-10-6 27h-38zM173 70h34" fill={face} />
        <circle cx={190} cy={48} r={39} />
        <path d="M162 76l56-56" stroke={face} strokeWidth={7} />
        <path d="M162 76l56-56" stroke="currentColor" strokeWidth={2.5} />
      </g>
      {[65, 190, 315].map((x) => (
        <g key={x}>
          <circle cx={x} cy={149} r={44} fill={face} stroke={frame} />
          <People x={x} y={147} scale={1.35} />
          <Shield x={x + 32} y={177} />
        </g>
      ))}
    </>
  );
}

export function CryptographicPropertyFigure() {
  return (
    <>
      <path
        d="M106 105H165C193 105 178 52 209 52H237M165 105C193 105 178 158 209 158H237"
        stroke={signal}
        strokeWidth={2}
      />
      <Peer x={165} y={105} />
      <circle cx={79} cy={105} r={61} fill={tint} stroke={signal} />
      <Key x={79} y={105} scale={1.05} />
      {[52, 158].map((y) => (
        <Plate key={y} x={222} y={y - 35} w={132} h={70}>
          {y === 52 ? <Avatar x={34} y={35} r={21} /> : <People x={34} y={35} />}
          <path d="M68 26H114" strokeWidth={3.5} />
          <path d="M68 40h34m-34 10h22" stroke={line} strokeWidth={2.5} />
          <Seal x={125} y={61} />
        </Plate>
      ))}
    </>
  );
}
