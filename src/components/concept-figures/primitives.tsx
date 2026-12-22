import { KeyRound, ShieldCheck, User, UsersRound } from "lucide-react";
import type { ReactNode } from "react";

export const line = "var(--line)";
export const edge = "var(--edge)";
export const frame = "var(--frame)";
export const face = "var(--face)";
export const signal = "var(--signal)";
export const tint = "var(--tint)";

type Point = { x: number; y: number };
type Frame = Point & { w: number; h: number; children?: ReactNode };

export function Plate({ x, y, w, h, radius = 12, children }: Frame & { radius?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} rx={radius} fill={face} stroke={frame} strokeWidth={1.5} />
      {children}
    </g>
  );
}

export function Browser({ x, y, w, h, children }: Frame) {
  return (
    <Plate x={x} y={y} w={w} h={h}>
      <path d={`M1 18 H${w - 1}`} stroke={edge} strokeWidth={1.2} />
      <path d="M11 9h.1 M19 9h.1 M27 9h.1" stroke={line} strokeWidth={3} />
      {children}
    </Plate>
  );
}

export function Peer({ x, y, r = 8 }: Point & { r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={tint} stroke={signal} strokeWidth={1.5} />
      <circle r={r * 0.42} fill={signal} stroke="none" />
    </g>
  );
}

export function Planet({ x, y, size }: Point & { size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 100})`} stroke={line} strokeWidth={2}>
      <path d="M-47 0a47 8 0 0 1 94 0M0 -47a8 47 0 0 0 0 94" />
      <circle r={30} fill={tint} stroke={signal} />
      <path d="M-47 0a47 8 0 0 0 94 0M0 -47a8 47 0 0 1 0 94" />
    </g>
  );
}

export function Avatar({ x, y, r = 16, accent = false }: Point & { r?: number; accent?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle
        r={r}
        fill={accent ? tint : face}
        stroke={accent ? signal : frame}
        strokeWidth={1.5}
      />
      <User
        x={-r * 0.7}
        y={-r * 0.7}
        size={r * 1.4}
        color={accent ? signal : "currentColor"}
        strokeWidth={r > 20 ? 1.4 : 2}
      />
    </g>
  );
}

export function People({ x, y, scale = 1 }: Point & { scale?: number }) {
  const size = 39 * scale;
  return <UsersRound x={x - size / 2} y={y - size / 2} size={size} strokeWidth={1.35} />;
}

export function Community({ x, y, r = 12 }: Point & { r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={face} stroke={frame} strokeWidth={1.5} />
      <People x={0} y={0} scale={r / 28} />
    </g>
  );
}

export function PowerSwitch({ x, y, r }: Point & { r: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={signal}>
      <circle r={r} fill={tint} strokeWidth={1.5} />
      <path
        d="M-5.5 -4.5a7.5 7.5 0 1 0 11 0M0 -8.5V0"
        transform={`scale(${r / 16})`}
        strokeWidth={28 / r}
      />
    </g>
  );
}

export function Seal({ x, y, crossed = false }: Point & { crossed?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={crossed ? "currentColor" : signal}>
      <circle r={13} fill={crossed ? face : tint} />
      <path d={crossed ? "M-4 -4L4 4M4 -4L-4 4" : "M-6 0l4 4 8-8"} strokeWidth={2} />
    </g>
  );
}

export function Lock({ x, y, accent = false }: Point & { accent?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={accent ? signal : "currentColor"} strokeWidth={2}>
      <path d="M-9 -4v-7a9 9 0 0 1 18 0v7" />
      <rect x={-15} y={-4} width={30} height={21} rx={4} fill={accent ? tint : face} />
      <circle cy={5} r={1.5} />
      <path d="M0 7v3" />
    </g>
  );
}

export function Servers({ x, y }: Point) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[-28, 0, 28].map((dy) => (
        <g key={dy} transform={`translate(0 ${dy})`}>
          <rect x={-39} y={-11} width={78} height={22} rx={6} fill={face} stroke={frame} />
          <circle cx={-27} r={2.8} fill="currentColor" stroke="none" />
          <path d="M11 -3v6m6-6v6m6-6v6m6-6v6" stroke={line} />
        </g>
      ))}
    </g>
  );
}

export function Key({ x, y, scale = 1 }: Point & { scale?: number }) {
  const size = 84 * scale;
  return (
    <KeyRound x={x - size / 2} y={y - size / 2} size={size} strokeWidth={0.95} color={signal} />
  );
}

export function Shield({ x, y }: Point) {
  return (
    <ShieldCheck x={x - 23} y={y - 23} size={46} color={signal} fill={tint} strokeWidth={1.35} />
  );
}
