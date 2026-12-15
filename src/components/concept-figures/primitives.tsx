import type { ReactNode } from "react";

export const BLUE_CORE = "#1a4fd0";
export const BLUE_GLOW = "#2563eb";
export const BLUE_SOFT = "#60a5fa";

/** Shared gradient and ambient-halo definitions scoped by a unique per-instance prefix. */
export function SchematicDefs({ uid }: { uid: string }) {
  return (
    <defs>
      <radialGradient id={`${uid}-blue-halo`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={BLUE_GLOW} stopOpacity="0.21" />
        <stop offset="55%" stopColor={BLUE_CORE} stopOpacity="0.065" />
        <stop offset="100%" stopColor={BLUE_CORE} stopOpacity="0" />
      </radialGradient>

      <radialGradient id={`${uid}-neutral-halo`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="currentColor" stopOpacity="0.11" />
        <stop offset="65%" stopColor="currentColor" stopOpacity="0.03" />
        <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
      </radialGradient>

      <linearGradient id={`${uid}-blue-line`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={BLUE_CORE} stopOpacity="0.45" />
        <stop offset="50%" stopColor={BLUE_GLOW} stopOpacity="0.95" />
        <stop offset="100%" stopColor={BLUE_SOFT} stopOpacity="0.7" />
      </linearGradient>

      <linearGradient id={`${uid}-blue-line-v`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={BLUE_SOFT} stopOpacity="0.85" />
        <stop offset="100%" stopColor={BLUE_CORE} stopOpacity="0.35" />
      </linearGradient>

      <linearGradient id={`${uid}-blue-panel`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={BLUE_GLOW} stopOpacity="0.16" />
        <stop offset="100%" stopColor={BLUE_CORE} stopOpacity="0.04" />
      </linearGradient>

      <linearGradient id={`${uid}-neutral-panel`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="currentColor" stopOpacity="0.07" />
        <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
      </linearGradient>

      <linearGradient id={`${uid}-fade-rail`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
        <stop offset="18%" stopColor="currentColor" stopOpacity="0.2" />
        <stop offset="82%" stopColor="currentColor" stopOpacity="0.2" />
        <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
      </linearGradient>
    </defs>
  );
}

/** Precision peer vertex: optional outer orbital ring, stroke ring, and core dot. */
export function PeerDot({
  accent = false,
  cx,
  cy,
  halo = false,
  muted = false,
  r = 4,
}: {
  accent?: boolean;
  cx: number;
  cy: number;
  halo?: boolean;
  muted?: boolean;
  r?: number;
}) {
  if (accent) {
    return (
      <g>
        {halo ? (
          <circle
            cx={cx}
            cy={cy}
            r={r + 5.5}
            fill={BLUE_GLOW}
            fillOpacity={0.12}
            stroke={BLUE_GLOW}
            strokeOpacity={0.32}
            strokeWidth={1}
          />
        ) : null}
        <circle cx={cx} cy={cy} r={r} fill={BLUE_GLOW} stroke="none" />
        <circle cx={cx} cy={cy} r={r * 0.42} fill="#dbeafe" stroke="none" />
      </g>
    );
  }

  return (
    <g opacity={muted ? 0.38 : 0.85}>
      {halo ? (
        <circle
          cx={cx}
          cy={cy}
          r={r + 4.5}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.22}
          strokeWidth={1}
        />
      ) : null}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="hsl(var(--background))"
        stroke="currentColor"
        strokeWidth={1.35}
      />
      <circle cx={cx} cy={cy} r={r * 0.42} fill="currentColor" stroke="none" />
    </g>
  );
}

/** Crisp architectural window/app frame with 3 micro-chrome dots and recessed surface tint. */
export function AppFrame({
  accent = false,
  children,
  dashed = false,
  h,
  muted = false,
  rx = 8,
  uid,
  w,
  x,
  y,
}: {
  accent?: boolean;
  children?: ReactNode;
  dashed?: boolean;
  h: number;
  muted?: boolean;
  rx?: number;
  uid: string;
  w: number;
  x: number;
  y: number;
}) {
  const headerH = Math.min(13, Math.max(10, h * 0.22));
  const dotY = y + headerH / 2;

  return (
    <g opacity={muted ? 0.42 : 1}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={rx}
        fill={accent ? `url(#${uid}-blue-panel)` : `url(#${uid}-neutral-panel)`}
        stroke={accent ? BLUE_GLOW : "currentColor"}
        strokeOpacity={accent ? 0.72 : 0.42}
        strokeWidth={accent ? 1.4 : 1.15}
        strokeDasharray={dashed ? "4 4" : undefined}
      />
      <line
        x1={x}
        y1={y + headerH}
        x2={x + w}
        y2={y + headerH}
        stroke={accent ? BLUE_GLOW : "currentColor"}
        strokeOpacity={accent ? 0.35 : 0.2}
        strokeWidth={1}
        strokeDasharray={dashed ? "3 3" : undefined}
      />
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          cx={x + 8 + i * 5.5}
          cy={dotY}
          r={1.3}
          fill={accent && i === 0 ? BLUE_GLOW : "currentColor"}
          fillOpacity={accent && i === 0 ? 0.9 : 0.36}
          stroke="none"
        />
      ))}
      {children}
    </g>
  );
}

/** Regular hexagon path centered at (cx, cy) with point-top orientation. */
export function hexPath(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = ((60 * i - 90) * Math.PI) / 180;
    const px = cx + r * Math.cos(angle);
    const py = cy + r * Math.sin(angle);
    pts.push(`${i === 0 ? "M" : "L"}${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  return `${pts.join(" ")}Z`;
}

/** Precision shield emblem (local moderation / community boundary). */
export function ShieldEmblem({
  accent = true,
  cx,
  cy,
  scale = 1,
}: {
  accent?: boolean;
  cx: number;
  cy: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      <path
        d="M0 -10 L8 -6.5 V0.5 C8 5.5 4.6 8.8 0 10.5 C-4.6 8.8 -8 5.5 -8 0.5 V-6.5 Z"
        fill={accent ? BLUE_GLOW : "currentColor"}
        fillOpacity={accent ? 0.16 : 0.08}
        stroke={accent ? BLUE_GLOW : "currentColor"}
        strokeOpacity={accent ? 0.9 : 0.55}
        strokeWidth={1.35}
      />
      <path
        d="M-3 0.2 L-0.8 2.6 L3.6 -2.2"
        fill="none"
        stroke={accent ? BLUE_GLOW : "currentColor"}
        strokeOpacity={accent ? 0.95 : 0.75}
        strokeWidth={1.35}
      />
    </g>
  );
}

/** Precision geometric cryptographic key emblem (hex bow + stepped bit teeth). */
export function CryptoKey({
  accent = true,
  scale = 1,
  x,
  y,
}: {
  accent?: boolean;
  scale?: number;
  x: number;
  y: number;
}) {
  const stroke = accent ? BLUE_GLOW : "currentColor";
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d={hexPath(0, 0, 13)}
        fill={stroke}
        fillOpacity={accent ? 0.14 : 0.08}
        stroke={stroke}
        strokeOpacity={accent ? 0.92 : 0.7}
        strokeWidth={1.5}
      />
      <circle
        cx={0}
        cy={0}
        r={4.2}
        fill="none"
        stroke={stroke}
        strokeOpacity={accent ? 0.9 : 0.65}
        strokeWidth={1.3}
      />
      <path
        d="M13 0 H42 M31 0 V7 M37 0 V5 M42 0 V8"
        fill="none"
        stroke={stroke}
        strokeOpacity={accent ? 0.95 : 0.75}
        strokeWidth={1.65}
      />
    </g>
  );
}

/** Minimal geometric padlock emblem (crisp, non-cartoon). */
export function LockGlyph({
  accent = false,
  cx,
  cy,
  scale = 1,
}: {
  accent?: boolean;
  cx: number;
  cy: number;
  scale?: number;
}) {
  const stroke = accent ? BLUE_GLOW : "currentColor";
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      <path
        d="M-4 -1 V-4.5 A4 4 0 0 1 4 -4.5 V-1"
        fill="none"
        stroke={stroke}
        strokeOpacity={accent ? 0.9 : 0.75}
        strokeWidth={1.35}
      />
      <rect
        x={-6.5}
        y={-1}
        width={13}
        height={9.5}
        rx={2.5}
        fill={stroke}
        fillOpacity={accent ? 0.18 : 0.1}
        stroke={stroke}
        strokeOpacity={accent ? 0.92 : 0.75}
        strokeWidth={1.35}
      />
      <circle cx={0} cy={3.8} r={1.3} fill={stroke} stroke="none" />
    </g>
  );
}

/** Subtle crosshair registration ticks giving the Observatory schematic precision. */
export function CornerTicks({ h, pad = 12, w }: { h: number; pad?: number; w: number }) {
  const s = 5;
  return (
    <g stroke="currentColor" strokeOpacity={0.16} strokeWidth={1}>
      <path d={`M${pad} ${pad + s}V${pad}H${pad + s}`} />
      <path d={`M${w - pad - s} ${pad}H${w - pad}V${pad + s}`} />
      <path d={`M${pad} ${h - pad - s}V${h - pad}H${pad + s}`} />
      <path d={`M${w - pad - s} ${h - pad}H${w - pad}V${h - pad - s}`} />
    </g>
  );
}
