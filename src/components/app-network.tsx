import { ArrowRight } from "lucide-react";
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

const clients = [
  {
    name: "5chan",
    slug: "5chan",
    preview: [0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${12 + 30 * i} 29)`}>
        <rect width="24" height="21" rx="3" fill={i === 1 ? tint : edge} stroke="none" />
        <path d="M4 16l5-6 4 4 4-6 4 8" stroke={i === 1 ? signal : line} />
        <path d="M1 28h20m-20 6h13" stroke={line} strokeWidth="2" />
      </g>
    )),
  },
  {
    name: "Seedit",
    slug: "seedit",
    preview: (
      <>
        <path d="M21 36v12q0 10 10 10h8" stroke={line} />
        <Avatar x={21} y={35} r={10} accent />
        <Avatar x={40} y={58} r={10} />
        <path d="M40 31h52M59 54h33" strokeWidth="3" />
        <path d="M40 39h35M59 62h21" stroke={line} strokeWidth="2" />
      </>
    ),
  },
  {
    name: "bitbones",
    slug: "bitbones",
    preview: (
      <g strokeWidth="2.5">
        <path
          d="M26 29q-6 0-6 6v5q0 6-6 6 6 0 6 6v5q0 6 6 6M82 29q6 0 6 6v5q0 6 6 6-6 0-6 6v5q0 6-6 6"
          stroke={signal}
        />
        <path d="M36 35h13m-13 11h20m-20 11h10" stroke={line} />
        <path d="M57 35h15m-8 11h8m-18 11h18" stroke={signal} />
      </g>
    ),
  },
  {
    name: "WeTube",
    slug: "wetube",
    preview: (
      <>
        <rect x="13" y="26" width="82" height="32" rx="4" fill={tint} stroke={edge} />
        <path d="M49 34l13 8-13 8z" fill={signal} stroke={signal} />
        <path d="M14 65h80" stroke={edge} strokeWidth="3" />
        <path d="M14 65h32" stroke={signal} strokeWidth="3" />
        <circle cx="46" cy="65" r="3" fill={signal} stroke="none" />
      </>
    ),
  },
  {
    name: "Infinipedia",
    slug: "infinipedia",
    preview: (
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
  },
  {
    name: "GitCommons",
    slug: "gitcommons",
    preview: (
      <g strokeWidth="2">
        <path d="M22 30v34" stroke={line} />
        <path d="M22 58q0-12 12-12t12-12" stroke={signal} />
        <Peer x={22} y={31} r={5} />
        <Peer x={22} y={62} r={5} />
        <Peer x={46} y={33} r={5} />
        <path d="M60 33h32m-32 21h32m-32 8h20" stroke={line} />
        <path d="M60 41h19" stroke={signal} />
      </g>
    ),
  },
];

export default function AppNetwork() {
  return (
    <div className="concept-figure mx-auto grid max-w-lg grid-cols-3 gap-y-1 md:max-w-5xl md:grid-cols-6">
      {clients.map(({ name, slug, preview }) => (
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
              {preview}
            </Browser>
          </svg>
          <span className="flex items-center gap-1 font-display text-xs font-semibold group-hover:underline group-focus-visible:underline underline-offset-4 min-[400px]:text-sm lg:text-base">
            {name}
            <ArrowRight
              aria-hidden="true"
              className="hidden size-3.5 min-[400px]:block rtl:rotate-180"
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
        {clients.map(({ slug }, i) => (
          <g key={slug} transform={`translate(${80 + 160 * i} 0)`}>
            <path d="M0 0V28" />
            {i < clients.length - 1 && (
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
