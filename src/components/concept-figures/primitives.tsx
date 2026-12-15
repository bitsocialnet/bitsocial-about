import type { ReactNode } from "react";

export const line = "var(--line)";
export const edge = "var(--edge)";
export const paper = "var(--paper)";
export const face = "var(--face)";
export const signal = "var(--signal)";
export const tint = "var(--tint)";
export const blue = "var(--blue)";

type Point = { x: number; y: number };
type Frame = Point & { w: number; h: number; children?: ReactNode };

export function Plate({ x, y, w, h, radius = 10, children }: Frame & { radius?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect y={4} width={w} height={h} rx={radius} fill={edge} stroke="none" />
      <rect width={w} height={h} rx={radius} fill={face} stroke={line} />
      {children}
    </g>
  );
}

export function Browser({ x, y, w, h, children }: Frame) {
  return (
    <Plate x={x} y={y} w={w} h={h}>
      <path d={`M1 18 H${w - 1}`} stroke={edge} strokeWidth={1.5} />
      <path d="M11 9h.1 M19 9h.1 M27 9h.1" stroke={line} strokeWidth={4} />
      {children}
    </Plate>
  );
}

export function Peer({ x, y, r = 8 }: Point & { r?: number }) {
  return <circle cx={x} cy={y} r={r} fill="var(--orb)" stroke={signal} strokeWidth={1.5} />;
}

export function Planet({ x, y, size }: Point & { size: number }) {
  return (
    <image
      href="/apple-touch-icon.png"
      x={x - size / 2}
      y={y - size / 2}
      width={size}
      height={size}
    />
  );
}

export function Avatar({ x, y, r = 16, accent = false }: Point & { r?: number; accent?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 16})`}>
      <circle
        r={16}
        fill={accent ? blue : face}
        stroke={accent ? signal : line}
        strokeWidth={1.6}
      />
      <g fill={accent ? "white" : "currentColor"} stroke="none">
        <circle cy={-4} r={4.5} />
        <path d="M-9 8a9 7 0 0 1 18 0q-9 5-18 0" />
      </g>
    </g>
  );
}

export function People({ x, y, scale = 1 }: Point & { scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="currentColor" stroke="none">
      <g fill={line}>
        <circle cx={-15} cy={-4} r={5} />
        <circle cx={15} cy={-4} r={5} />
        <path d="M-24 10v-1a9 9 0 0 1 15-7q-5 3-5 8z M24 10v-1a9 9 0 0 0-15-7q5 3 5 8z" />
      </g>
      <circle cy={-7} r={7} />
      <path d="M-11 14v-2a11 10 0 0 1 22 0v2z" />
    </g>
  );
}

export function Seal({ x, y, crossed = false }: Point & { crossed?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={13} stroke={crossed ? paper : signal} fill={crossed ? "currentColor" : blue} />
      <path
        d={crossed ? "M-4 -4L4 4M4 -4L-4 4" : "M-6 0l4 4 8-8"}
        stroke={crossed ? paper : "white"}
        strokeWidth={3}
      />
    </g>
  );
}

export function Lock({ x, y, accent = false }: Point & { accent?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-9 -3v-8a9 9 0 0 1 18 0v8"
        stroke={accent ? signal : "currentColor"}
        strokeWidth={5}
      />
      <rect
        x={-16}
        y={-6}
        width={32}
        height={24}
        rx={5}
        stroke={accent ? signal : "currentColor"}
        fill={accent ? blue : "currentColor"}
      />
      <path d="M0 5v5" stroke={accent ? "white" : paper} strokeWidth={3.5} />
      <circle cy={4} r={3.5} fill={accent ? "white" : paper} stroke="none" />
    </g>
  );
}

export function Servers({ x, y }: Point) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[-28, 0, 28].map((dy) => (
        <g key={dy} transform={`translate(0 ${dy})`}>
          <rect x={-39} y={-11} width={78} height={22} rx={5} fill={face} stroke={line} />
          <circle cx={-27} r={3.5} fill="currentColor" stroke="none" />
          <path d="M11 -3v6m6-6v6m6-6v6m6-6v6" stroke={line} />
        </g>
      ))}
    </g>
  );
}

export function Key({ x, y, scale = 1 }: Point & { scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(-42)`}>
      <path
        d="M-7 -7a22 22 0 1 0 0 14h15v8h11v-8h8v8h11v-8h4l6-7-7-7z M-38 0a6 6 0 1 0 12 0 6 6 0 1 0-12 0Z"
        stroke={signal}
        fill={blue}
        fillRule="evenodd"
      />
      <path d="M-6 -2H39" stroke="#acd7ff" strokeWidth={2.5} />
    </g>
  );
}

export function Shield({ x, y, scale = 1 }: Point & { scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M0 -20Q8 -14 17 -13V-2Q17 13 0 21Q-17 13-17-2V-13Q-8 -14 0 -20Z"
        fill={blue}
        stroke={signal}
      />
      <path d="M-7 0l5 5 10-11" stroke="white" strokeWidth={3.5} />
    </g>
  );
}
