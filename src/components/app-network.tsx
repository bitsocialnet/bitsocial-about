import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  Avatar,
  Browser,
  edge,
  line,
  Peer,
  signal,
  tint,
} from "@/components/concept-figures/primitives";
import { FEATURED_APPS } from "@/lib/apps-data";

const previews: Record<string, ReactNode> = {
  "5chan": [0, 1, 2].map((i) => (
    <g key={i} transform={`translate(${12 + 30 * i} 29)`}>
      <rect width="24" height="21" rx="3" fill={i === 1 ? tint : edge} stroke="none" />
      <path d="M4 16l5-6 4 4 4-6 4 8" stroke={i === 1 ? signal : line} />
      <path d="M1 28h20m-20 6h13" stroke={line} strokeWidth="2" />
    </g>
  )),
  seedit: (
    <>
      <path d="M21 36v12q0 10 10 10h8" stroke={line} />
      <Avatar x={21} y={35} r={10} accent />
      <Avatar x={40} y={58} r={10} />
      <path d="M40 31h52M59 54h33" strokeWidth="3" />
      <path d="M40 39h35M59 62h21" stroke={line} strokeWidth="2" />
    </>
  ),
  wetube: (
    <>
      <rect x="13" y="26" width="82" height="32" rx="4" fill={tint} stroke={edge} />
      <path d="M49 34l13 8-13 8z" fill={signal} stroke={signal} />
      <path d="M14 65h80" stroke={edge} strokeWidth="3" />
      <path d="M14 65h32" stroke={signal} strokeWidth="3" />
      <circle cx="46" cy="65" r="3" fill={signal} stroke="none" />
    </>
  ),
  infinipedia: (
    <>
      <path
        d="M14 29q20-5 40 2 20-7 40-2v34q-20-5-40 2-20-7-40-2zM54 31v34"
        fill={tint}
        stroke={signal}
      />
      <path d="M23 37h15m25 14h21" stroke={signal} strokeWidth="3" />
      <path d="M23 45h22m-22 7h17M63 37h22m-22 7h17" stroke={line} strokeWidth="2" />
    </>
  ),
  "peoples-archive": (
    <>
      <path d="M12 64h84" strokeWidth="2" />
      {[15, 30, 45, 60].map((x, i) => {
        const height = [32, 38, 29, 34][i];
        return (
          <g key={x} transform={`translate(${x} 64)`} stroke={i === 1 ? signal : line}>
            <rect y={-height} width="12" height={height} rx="2" fill={i === 1 ? tint : "none"} />
            <path d={`M3 ${6 - height}h6M3 -6h6`} />
          </g>
        );
      })}
      <g transform="translate(73 33) rotate(-17)" stroke={signal}>
        <rect width="12" height="32" rx="2" fill={tint} />
        <path d="M3 6h6M3 26h6" />
      </g>
    </>
  ),
  "bitsocial-forum": (
    <>
      <path d="M33 19v55M34 38h73M34 56h73" stroke={edge} />
      <path d="M10 30h14m-14 8h9m-9 8h12m-12 8h8" stroke={line} strokeWidth="2" />
      {[29, 47, 65].map((y, i) => (
        <g key={y} transform={`translate(42 ${y})`} stroke={i === 0 ? signal : line}>
          <path d="M0 -4h11v7H5L2 6V3H0z" fill={i === 0 ? tint : "none"} />
          <path d={`M19 0h${[28, 21, 32][i]}`} strokeWidth="2.5" />
          <circle cx="56" r="1.5" />
        </g>
      ))}
    </>
  ),
};

export default function AppNetwork() {
  return (
    <div className="concept-figure mx-auto grid max-w-lg grid-cols-3 gap-y-1 md:max-w-5xl md:grid-cols-6">
      {FEATURED_APPS.map(({ name, slug }) => (
        <Link
          key={slug}
          to={`/projects/${slug}`}
          className="focus-ring-app group flex flex-col items-center gap-2 rounded-xl py-1 hover:[--frame:var(--signal)] focus-visible:[--frame:var(--signal)]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 112 80"
            className="w-5/6 max-w-32"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.6"
          >
            <Browser x={2} y={2} w={108} h={76}>
              {previews[slug]}
            </Browser>
          </svg>
          <span className="flex max-w-full items-center justify-center gap-1 px-1 text-center font-display text-xs font-semibold leading-tight text-balance group-hover:underline group-focus-visible:underline underline-offset-4 sm:text-sm lg:text-base">
            {name}
            <ArrowRight
              aria-hidden="true"
              className="hidden size-3.5 shrink-0 min-[480px]:block md:hidden lg:block rtl:rotate-180"
            />
          </span>
        </Link>
      ))}
      {/* On phones the network sits between the two rows of apps. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 480 92"
        className="col-span-full row-start-2 w-full md:hidden"
        fill="none"
        stroke={signal}
        strokeWidth="1.6"
      >
        <path d="M80 0V92M240 0V92M400 0V92M80 24H400L240 68 80 24M80 68H400L240 24 80 68" />
        {[80, 240, 400].map((x) => (
          <g key={x}>
            <Peer x={x} y={24} />
            <Peer x={x} y={68} />
          </g>
        ))}
        <Peer x={160} y={46} />
        <Peer x={320} y={46} />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 960 78"
        className="col-span-full hidden w-full md:block"
        fill="none"
        stroke={signal}
        strokeWidth="1.6"
      >
        <path d="M80 28H880M160 64H800" />
        {FEATURED_APPS.map(({ slug }, i) => (
          <g key={slug} transform={`translate(${80 + 160 * i} 0)`}>
            <path d="M0 0V28" />
            {i < FEATURED_APPS.length - 1 && (
              <>
                <path d="M0 28L80 64 160 28" />
                <Peer x={80} y={64} />
              </>
            )}
            <Peer x={0} y={28} />
          </g>
        ))}
      </svg>
    </div>
  );
}
