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
];

export default function AppNetwork() {
  return (
    <div className="concept-figure mx-auto max-w-lg">
      <div className="grid grid-cols-3">
        {clients.map(({ name, slug, preview }) => (
          <Link
            key={slug}
            to={`/projects/${slug}`}
            className="focus-ring-app group mx-auto flex w-5/6 max-w-32 flex-col items-center gap-2 rounded-xl py-1 hover:[--frame:var(--signal)] focus-visible:[--frame:var(--signal)]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 112 80"
              className="w-full"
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
            <span className="flex items-center gap-1 font-display text-sm font-semibold group-hover:underline group-focus-visible:underline underline-offset-4 sm:text-base">
              {name}
              <ArrowRight aria-hidden="true" className="size-3.5 rtl:rotate-180" />
            </span>
          </Link>
        ))}
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 480 78"
        className="mt-1 w-full"
        fill="none"
        stroke={signal}
        strokeWidth="1.6"
      >
        <path d="M80 0V28H400V0M240 0V28M80 28L160 64H320L400 28M160 64L240 28L320 64" />
        {[80, 240, 400].map((x) => (
          <Peer key={x} x={x} y={28} />
        ))}
        <Peer x={160} y={64} />
        <Peer x={320} y={64} />
      </svg>
    </div>
  );
}
