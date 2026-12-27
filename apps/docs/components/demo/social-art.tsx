import * as React from "react";

/** Pictures for the feed, drawn here so the demo needs no photos of real people or places. */
export type ArtName = "lake" | "window" | "bowls";

const frame = { viewBox: "0 0 400 300", preserveAspectRatio: "xMidYMid slice", className: "block h-full w-full" };

function Lake({ id }: { id: string }) {
  return (
    <svg {...frame} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#28436b" /><stop offset=".55" stopColor="#d98a72" /><stop offset="1" stopColor="#f7cf9a" /></linearGradient>
        <linearGradient id={`${id}-water`} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#e2a583" /><stop offset="1" stopColor="#2c4365" /></linearGradient>
      </defs>
      <path d="M0 0h400v190H0z" fill={`url(#${id}-sky)`} />
      <circle cx="262" cy="136" fill="#fff0cf" r="19" />
      <path d="M0 158l58-46 34 24 52-62 49 58 30-22 47 44 38-28 92 58v20H0z" fill="#6c5c7c" />
      <path d="M0 178l72-30 62 22 70-36 66 34 60-20 70 30v26H0z" fill="#38415f" />
      <path d="M0 186h400v114H0z" fill={`url(#${id}-water)`} />
      <path d="M238 200h48M226 214h72M244 228h38M232 243h58M250 258h24" stroke="#fbe2b9" strokeLinecap="round" strokeWidth="3" opacity=".7" />
      <path d="M0 300v-46c22-8 44-4 60 8s40 14 58 38z" fill="#1c2338" />
      <path d="M34 262l9-62 9 62zM58 270l8-48 8 48zM12 258l8-52 8 52z" fill="#1c2338" />
    </svg>
  );
}

function Window() {
  return (
    <svg {...frame} aria-hidden="true">
      <path d="M0 0h400v300H0z" fill="#e9dfd0" />
      <path d="M92 28h216v190H92z" fill="#fffaf0" />
      <path d="M102 38h93v170h-93zM205 38h93v170h-93z" fill="#a9cdd8" />
      <path d="M102 160c30-26 60-20 93-8v56h-93zM205 156c34-22 62-10 93-2v54h-93z" fill="#7fa88a" />
      <path d="M70 218h260v14H70z" fill="#c8ad89" />
      <path d="M0 232h400v68H0z" fill="#dccbb3" />
      <path d="M128 176h46l-7 42h-32z" fill="#c2623f" />
      <path d="M151 178c-4-34-24-42-38-40 2 20 16 34 38 40zM151 178c0-44 12-60 30-66 6 26-6 52-30 66zM151 178c-10-30-6-58 2-72 14 22 12 50-2 72z" fill="#33694a" />
      <path d="M228 188h42v18a12 12 0 01-12 12h-18a12 12 0 01-12-12z" fill="#fdfdfb" />
      <path d="M270 193h6a8 8 0 010 16h-6" fill="none" stroke="#fdfdfb" strokeWidth="5" />
      <path d="M240 178c-5-8 5-10 0-19M254 178c-5-8 5-10 0-19" fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="3" opacity=".8" />
    </svg>
  );
}

function Bowls() {
  return (
    <svg {...frame} aria-hidden="true">
      <path d="M0 0h400v212H0z" fill="#33524f" />
      <path d="M0 212h400v88H0z" fill="#b98a5f" />
      <path d="M0 212h400v7H0z" fill="#8f6641" />
      <path d="M42 128h132c0 48-24 84-50 88H92c-26-4-50-40-50-88z" fill="#e8dcc6" />
      <path d="M42 128h132c0 9-1 17-3 25H45c-2-8-3-16-3-25z" fill="#5c87a6" />
      <path d="M188 156h98c0 34-18 58-38 60h-22c-20-2-38-26-38-60z" fill="#cf7350" />
      <path d="M188 156h98c0 6 0 11-2 16h-94c-2-5-2-10-2-16z" fill="#f0c9a4" />
      <path d="M302 92h50c-2 18 12 32 12 66 0 32-10 56-20 58h-34c-10-2-20-26-20-58 0-34 14-48 12-66z" fill="#dfe3d6" />
      <path d="M291 140c24 8 48 8 72 0l1 18c-24 8-50 8-74 0z" fill="#33524f" opacity=".55" />
    </svg>
  );
}

export function Art({ name }: { name: ArtName }) {
  const id = React.useId();
  return name === "lake" ? <Lake id={id} /> : name === "window" ? <Window /> : <Bowls />;
}
