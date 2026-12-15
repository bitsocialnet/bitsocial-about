import type { ReactNode } from "react";

export type ConceptFigureId =
  | "rented-identity"
  | "single-owner"
  | "one-rulebook"
  | "browser-node"
  | "browser-unstoppable"
  | "community-rules"
  | "app-filters"
  | "text-only"
  | "open-source"
  | "peer-to-peer"
  | "social-apps"
  | "no-servers"
  | "no-global-bans"
  | "cryptographic-property"
  | "plan-boards"
  | "plan-feed"
  | "plan-chain"
  | "plan-providers"
  | "plan-all";

// Blue marks what Bitsocial changes; everything else stays neutral (DESIGN.md, Blue Signal Rule).
const ACCENT = "stroke-blue-glow";
const ACCENT_FILL = "fill-blue-glow stroke-none";
const FAINT = "opacity-50";

function Person({ x, y }: { x: number; y: number }) {
  return (
    <>
      <circle cx={x} cy={y - 9} r={5} />
      <path d={`M${x - 10} ${y + 9}a10 10 0 0 1 20 0`} />
    </>
  );
}

function BrowserWindow({
  className,
  dashed,
  h,
  w,
  x,
  y,
}: {
  className?: string;
  dashed?: boolean;
  h: number;
  w: number;
  x: number;
  y: number;
}) {
  return (
    <g className={className} strokeDasharray={dashed ? "3 4" : undefined}>
      <rect x={x} y={y} width={w} height={h} rx={4} />
      <path d={`M${x} ${y + 8}h${w}`} />
    </g>
  );
}

function House({ x }: { x: number }) {
  return (
    <>
      <path d={`M${x} 82V44l22-18 22 18v38z`} />
      <g className={ACCENT}>
        <rect x={x + 15} y={60} width={14} height={11} rx={2} />
        <path d={`M${x + 18} 60v-4a4 4 0 0 1 8 0v4`} />
      </g>
    </>
  );
}

const FIGURES: Record<ConceptFigureId, ReactNode> = {
  // Your account is a row in the company's database, and the company holds the key.
  "rented-identity": (
    <>
      <Person x={46} y={50} />
      <path d="M64 50h66" strokeDasharray="3 5" />
      <ellipse cx={172} cy={22} rx={36} ry={9} />
      <path d="M136 22v52a36 9 0 0 0 72 0V22" />
      <path d="M136 40a36 9 0 0 0 72 0" className={FAINT} />
      <circle cx={158} cy={62} r={5} />
      <path d="M163 62h22M179 62v5M185 62v5" />
    </>
  ),
  // Everyone connects through one server; when it breaks, all of them are cut off.
  "single-owner": (
    <>
      <path
        d="M44 20l60 22M44 76l60-22M26 48h78M196 20l-60 22M196 76l-60-22M214 48h-78"
        className={FAINT}
      />
      {[
        [44, 20],
        [44, 76],
        [26, 48],
        [196, 20],
        [196, 76],
        [214, 48],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={4} />
      ))}
      <rect x={104} y={32} width={32} height={32} rx={4} />
      <path d="M110 43h8M110 53h8" className={FAINT} />
      <path d="M124 26l-6 14 8 6-7 10 5 14" strokeWidth={2} />
    </>
  ),
  // One private ruleset applied to every community below it.
  "one-rulebook": (
    <>
      <rect x={104} y={6} width={32} height={36} rx={3} />
      <path d="M111 16h18M111 24h18M111 32h11" className={FAINT} />
      <path d="M120 42v12M36 66V54h168v12M92 54v12M148 54v12" />
      {[36, 92, 148, 204].map((cx) => (
        <g key={cx}>
          <path d={`M${cx - 4} 62l4 4 4-4`} />
          <circle cx={cx} cy={80} r={10} />
          <circle cx={cx} cy={80} r={2} className={FAINT} />
        </g>
      ))}
    </>
  ),
  // The tab is a peer among desktop, phone and server nodes, not a client of one of them.
  "browser-node": (
    <>
      <path
        d="M92 44L50 34M92 56L54 72M148 44l44-14M148 56l42 16M34 46v16M204 44v16"
        className={FAINT}
      />
      <rect x={18} y={22} width={30} height={20} rx={2} />
      <path d="M13 46h40" />
      <BrowserWindow x={20} y={62} w={32} h={22} />
      <rect x={196} y={12} width={16} height={30} rx={3} />
      <rect x={190} y={60} width={30} height={24} rx={3} />
      <path d="M196 68h6M196 76h6" className={FAINT} />
      <BrowserWindow x={92} y={26} w={56} h={44} className={ACCENT} />
      <circle cx={120} cy={52} r={4} className={ACCENT_FILL} />
      <circle cx={120} cy={52} r={10} className={`${ACCENT} ${FAINT}`} />
    </>
  ),
  // Take one copy of the page down and the others still reach the same swarm.
  "browser-unstoppable": (
    <>
      <BrowserWindow x={16} y={6} w={44} h={24} />
      <BrowserWindow x={16} y={36} w={44} h={24} dashed className={FAINT} />
      <path d="M31 44l14 12M45 44l-14 12" className={FAINT} />
      <BrowserWindow x={16} y={66} w={44} h={24} />
      <path d="M60 18l82 14M60 78l94-14" />
      <g className={ACCENT}>
        <path d="M146 32l32-12 30 18-14 30-36-4-12-32zM146 32l48 36M178 20l-20 44M208 38l-50 26" />
      </g>
      {[
        [146, 32],
        [178, 20],
        [208, 38],
        [194, 68],
        [158, 64],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={4} className={ACCENT_FILL} />
      ))}
    </>
  ),
  // Every community keeps its own lock; there is no master key above them.
  "community-rules": (
    <>
      <path d="M8 82h224" className={FAINT} />
      <House x={28} />
      <House x={98} />
      <House x={168} />
    </>
  ),
  // An app chooses what it lists: some communities shown, a known-bad one hidden.
  "app-filters": (
    <>
      <rect x={66} y={8} width={108} height={80} rx={6} />
      <path d="M66 22h108" />
      <circle cx={80} cy={37} r={4} />
      <path d="M92 37h44" />
      <path d="M150 37l4 4 8-8" className={ACCENT} />
      <g className={FAINT} strokeDasharray="3 4">
        <circle cx={80} cy={55} r={4} />
        <path d="M92 55h44" />
      </g>
      <circle cx={156} cy={55} r={6} />
      <path d="M152 59l8-8" />
      <circle cx={80} cy={73} r={4} />
      <path d="M92 73h44" />
      <path d="M150 73l4 4 8-8" className={ACCENT} />
    </>
  ),
  // The network carries text; an image is only a link to another website.
  "text-only": (
    <>
      <g className={ACCENT}>
        <rect x={38} y={18} width={52} height={60} rx={4} />
        <path d="M48 32h32M48 42h32M48 52h32M48 62h18" />
      </g>
      <path d="M96 48h44" strokeDasharray="3 5" />
      <path d="M134 43l6 5-6 5" />
      <g className={FAINT} strokeDasharray="3 4">
        <rect x={148} y={22} width={58} height={52} rx={4} />
      </g>
      <circle cx={164} cy={38} r={4} className={FAINT} />
      <path d="M152 68l16-18 10 10 8-8 16 16" className={FAINT} />
    </>
  ),
  // Public code anyone can read and fork.
  "open-source": (
    <>
      <rect x={30} y={12} width={84} height={72} rx={6} />
      <path d="M30 24h84" />
      <path d="M56 44L46 54l10 10M88 44l10 10-10 10M77 40l-10 28" />
      <path d="M114 54h32" strokeDasharray="3 5" />
      <path d="M160 31v34M160 34c0 14 44 0 44 9" className={ACCENT} />
      {[
        [160, 24],
        [160, 72],
        [204, 48],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={5} className={ACCENT} />
      ))}
    </>
  ),
  // A swarm with no centre: every peer connects to several others.
  "peer-to-peer": (
    <>
      <path
        d="M40 24l56-10 54 16 50-12 14 34-34 22-60-12-60 10zM96 14l24 48 30-32 30 44M60 72l36-58M150 30l64 22"
        className={ACCENT}
      />
      {[
        [40, 24],
        [96, 14],
        [150, 30],
        [200, 18],
        [214, 52],
        [180, 74],
        [120, 62],
        [60, 72],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={4} className={ACCENT_FILL} />
      ))}
    </>
  ),
  // Three different apps, one shared network underneath.
  "social-apps": (
    <>
      <BrowserWindow x={24} y={6} w={48} h={32} />
      <path d="M32 20h8v8h-8zM44 20h8v8h-8zM56 20h8v8h-8z" className={FAINT} />
      <BrowserWindow x={96} y={6} w={48} h={32} />
      <path d="M104 21h32M108 27h24M104 33h18" className={FAINT} />
      <BrowserWindow x={168} y={6} w={48} h={32} />
      <circle cx={180} cy={25} r={4} className={FAINT} />
      <path d="M190 22h18M190 29h12" className={FAINT} />
      <path d="M48 38l44 40M120 38v26M192 38l-44 40" />
      <path d="M92 78l28-14 28 14z" className={ACCENT} />
      {[
        [92, 78],
        [120, 64],
        [148, 78],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={4} className={ACCENT_FILL} />
      ))}
    </>
  ),
  // No rented datacenter: the node runs at home and reaches peers directly.
  "no-servers": (
    <>
      <g className={FAINT} strokeDasharray="3 4">
        <rect x={28} y={16} width={42} height={64} rx={4} />
        <path d="M28 37h42M28 59h42" />
      </g>
      <path d="M36 26l26 44M62 26L36 70" />
      <path d="M128 84V44l32-24 32 24v40z" />
      <g className={ACCENT}>
        <rect x={148} y={54} width={24} height={18} rx={3} />
        <path d="M172 60l44-28M172 66l48 6" />
      </g>
      <circle cx={156} cy={63} r={2} className={ACCENT_FILL} />
      <circle cx={218} cy={30} r={4} className={ACCENT_FILL} />
      <circle cx={222} cy={72} r={4} className={ACCENT_FILL} />
    </>
  ),
  // No admin above the communities; each one keeps its own lock.
  "no-global-bans": (
    <>
      <g className={FAINT}>
        <circle cx={120} cy={12} r={6} />
        <path d="M106 36a14 14 0 0 1 28 0" />
      </g>
      <path d="M100 2l40 38" strokeWidth={2} />
      {[50, 120, 190].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={68} r={18} />
          <g className={ACCENT}>
            <rect x={cx - 7} y={66} width={14} height={11} rx={2} />
            <path d={`M${cx - 4} 66v-4a4 4 0 0 1 8 0v4`} />
          </g>
        </g>
      ))}
    </>
  ),
  // One key you hold controls both your profile and your community.
  "cryptographic-property": (
    <>
      <Person x={40} y={50} />
      <path d="M58 48h26" />
      <g className={ACCENT}>
        <circle cx={94} cy={48} r={8} />
        <path d="M102 48h36M128 48v7M136 48v7" />
      </g>
      <path d="M142 44l18-14M142 52l24 12" strokeDasharray="3 5" />
      <rect x={162} y={8} width={54} height={34} rx={4} />
      <circle cx={176} cy={25} r={5} className={FAINT} />
      <path d="M188 21h18M188 29h12" className={FAINT} />
      <circle cx={188} cy={72} r={16} />
      <circle cx={182} cy={74} r={2} className={FAINT} />
      <circle cx={188} cy={66} r={2} className={FAINT} />
      <circle cx={194} cy={74} r={2} className={FAINT} />
    </>
  ),
  // Phase 1: an imageboard grid and a threaded forum.
  "plan-boards": (
    <>
      <g className={ACCENT}>
        <rect x={24} y={10} width={84} height={76} rx={6} />
        <rect x={132} y={10} width={84} height={76} rx={6} />
      </g>
      <path d="M34 24h16v20H34zM58 24h16v20H58zM82 24h16v20H82zM34 52h16v20H34zM58 52h16v20H58zM82 52h16v20H82z" />
      <path d="M144 26h48M154 42h44M164 58h34M154 74h38" />
      <path d="M146 34v40M156 50v8" className={FAINT} />
    </>
  ),
  // Phase 2: a public feed of posts with followers on each side.
  "plan-feed": (
    <>
      <g className={FAINT}>
        <Person x={32} y={50} />
        <Person x={208} y={50} />
        <path d="M48 48h26M166 48h26" strokeDasharray="3 5" />
      </g>
      <rect x={76} y={6} width={88} height={84} rx={6} className={ACCENT} />
      <path d="M76 34h88M76 62h88" className={FAINT} />
      {[20, 48, 76].map((cy) => (
        <g key={cy}>
          <circle cx={90} cy={cy} r={5} />
          <path d={`M102 ${cy - 3}h48M102 ${cy + 4}h32`} />
        </g>
      ))}
    </>
  ),
  // Phase 3: a chain of linked blocks.
  "plan-chain": (
    <>
      <path d="M76 48h20M144 48h20" />
      <path d="M212 48h16" strokeDasharray="3 4" className={FAINT} />
      {[28, 96, 164].map((x) => (
        <g key={x}>
          <rect x={x} y={30} width={48} height={36} rx={4} className={ACCENT} />
          <path d={`M${x + 10} 43h28M${x + 10} 53h18`} className={FAINT} />
        </g>
      ))}
    </>
  ),
  // Phase 4: many competing providers; the user picks one and can switch.
  "plan-providers": (
    <>
      <Person x={40} y={50} />
      <path d="M58 48h30" />
      <path d="M88 48c20 0 20-30 44-30M88 48c20 0 20 30 44 30" className={FAINT} />
      <path d="M88 48h44" className={ACCENT} />
      {[8, 68].map((y) => (
        <g key={y}>
          <rect x={132} y={y} width={76} height={20} rx={4} />
          <path d={`M142 ${y + 10}h8M158 ${y + 10}h30`} className={FAINT} />
        </g>
      ))}
      <rect x={132} y={38} width={76} height={20} rx={4} className={ACCENT} />
      <circle cx={146} cy={48} r={2} className={ACCENT_FILL} />
      <path d="M158 48h30" className={FAINT} />
    </>
  ),
  // Phase 5: video, writing, funding and profile clients on the same network.
  "plan-all": (
    <>
      <BrowserWindow x={14} y={10} w={46} h={34} />
      <path d="M33 22l10 6-10 6z" />
      <BrowserWindow x={70} y={10} w={46} h={34} />
      <path d="M78 25h30M78 31h30M78 37h18" className={FAINT} />
      <BrowserWindow x={126} y={10} w={46} h={34} />
      <path d="M134 38v-8M144 38V26M154 38V22M164 38v-6" />
      <BrowserWindow x={182} y={10} w={46} h={34} />
      <circle cx={194} cy={29} r={4} className={FAINT} />
      <path d="M204 26h16M204 33h10" className={FAINT} />
      <path d="M37 44v16M93 44v16M149 44v16M205 44v16" />
      <path
        d="M37 60l56 22 56-22 56 22M37 60h168M93 60v22M205 60v22M93 82h112"
        className={ACCENT}
      />
      {[
        [37, 60],
        [93, 60],
        [149, 60],
        [205, 60],
        [93, 82],
        [205, 82],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={3.5} className={ACCENT_FILL} />
      ))}
    </>
  ),
};

/** Small line diagram that restates a card's claim; decorative, the card text carries the meaning. */
export default function ConceptFigure({ id }: { id: ConceptFigureId }) {
  return (
    <div
      aria-hidden="true"
      className="rounded-2xl border border-[var(--glass-border-subtle)] bg-background/40 px-4 py-3 text-muted-foreground dark:bg-background/20"
    >
      <svg
        viewBox="0 0 240 96"
        className="mx-auto block h-24 w-full max-w-[18rem]"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {FIGURES[id]}
      </svg>
    </div>
  );
}
