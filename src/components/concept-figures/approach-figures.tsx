import type { ReactNode } from "react";
import { Community, face, frame, line, signal } from "@/components/concept-figures/primitives";

// Only the Bitsocial drawing is blue. Whoever can turn a community off elsewhere stays neutral.
type Spot = readonly [x: number, y: number];

function Communities({ at, accent }: { at: readonly Spot[]; accent?: boolean }) {
  return at.map(([x, y]) => (
    <Community key={`${x} ${y}`} x={x} y={y} r={accent ? 16 : 13} accent={accent} />
  ));
}

/** A server or node with a power switch on it. `children` is its outline. */
function Switched({ at, children }: { at: readonly Spot[]; children: ReactNode }) {
  return at.map(([x, y]) => (
    <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
      <g fill={face} stroke={frame} strokeWidth={1.5}>
        {children}
      </g>
      <path d="M-5 -4a7 7 0 1 0 10 0M0 -8V-0.5" strokeWidth={1.8} />
    </g>
  ));
}

export function FederatedFigure() {
  return (
    <>
      <path
        d="M112 46H208L160 104ZM60 22 112 46 56 78M260 22 208 46 264 78M100 122 160 104 220 122"
        stroke={line}
      />
      <Communities
        at={[
          [60, 22],
          [56, 78],
          [260, 22],
          [264, 78],
          [100, 122],
          [220, 122],
        ]}
      />
      <Switched
        at={[
          [112, 46],
          [208, 46],
          [160, 104],
        ]}
      >
        <rect x={-18} y={-18} width={36} height={36} rx={7} />
      </Switched>
    </>
  );
}

export function BlockchainFigure() {
  return (
    <>
      <path d="M61 72V20M127 72V124M193 72V20M259 72V124" stroke={line} />
      <path d="M61 72H259" stroke={line} strokeWidth={3} />
      <Communities
        at={[
          [61, 20],
          [127, 124],
          [193, 20],
          [259, 124],
        ]}
      />
      <Switched
        at={[
          [61, 72],
          [127, 72],
          [193, 72],
          [259, 72],
        ]}
      >
        <path d="M0 -22 19 -11V11L0 22-19 11V-11Z" />
      </Switched>
    </>
  );
}

export function PeerToPeerCommunitiesFigure() {
  return (
    <>
      <path
        d="M112 22H208L262 72 208 122H112L58 72ZM58 72H262M112 22 208 122M208 22 112 122"
        stroke={signal}
      />
      <Communities
        accent
        at={[
          [112, 22],
          [208, 22],
          [58, 72],
          [160, 72],
          [262, 72],
          [112, 122],
          [208, 122],
        ]}
      />
    </>
  );
}
