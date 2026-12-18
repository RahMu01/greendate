/**
 * Original GreenDate mascot illustration: Silent Panda meets Emerald Owl.
 * Hand-built SVG — no stock art, no copied characters.
 */
export default function MascotArt() {
  return (
    <svg viewBox="0 0 520 380" role="img" aria-label="A panda and an owl chatting anonymously" className="h-auto w-full">
      <defs>
        <linearGradient id="gd-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#065f46" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>
      </defs>
      <rect x="10" y="10" width="500" height="360" rx="36" fill="url(#gd-sky)" />
      <circle cx="90" cy="70" r="26" fill="#a7f3d0" opacity=".18" />
      <circle cx="450" cy="320" r="40" fill="#a7f3d0" opacity=".14" />
      <circle cx="430" cy="64" r="14" fill="#a7f3d0" opacity=".22" />

      {/* chat bubbles */}
      <g className="gd-float">
        <rect x="196" y="52" width="150" height="52" rx="18" fill="#f8fafc" />
        <path d="M232 104l-6 22 30-22z" fill="#f8fafc" />
        <text x="216" y="85" fontSize="19" fontWeight="600" fill="#064e3b">Hey! 👋</text>
      </g>
      <g className="gd-float-slow">
        <rect x="286" y="128" width="176" height="52" rx="18" fill="#a7f3d0" />
        <path d="M414 180l8 22-34-22z" fill="#a7f3d0" />
        <text x="306" y="161" fontSize="18" fontWeight="600" fill="#064e3b">Guess my dept?</text>
      </g>

      {/* panda */}
      <g>
        <circle cx="118" cy="196" r="30" fill="#0b2e23" />
        <circle cx="222" cy="196" r="30" fill="#0b2e23" />
        <ellipse cx="170" cy="258" rx="82" ry="76" fill="#f8fafc" />
        <ellipse cx="136" cy="248" rx="17" ry="23" fill="#0b2e23" transform="rotate(-18 136 248)" />
        <ellipse cx="204" cy="248" rx="17" ry="23" fill="#0b2e23" transform="rotate(18 204 248)" />
        <circle cx="138" cy="246" r="6" fill="#f8fafc" />
        <circle cx="202" cy="246" r="6" fill="#f8fafc" />
        <ellipse cx="170" cy="274" rx="10" ry="7" fill="#0b2e23" />
        <path d="M156 292q14 12 28 0" stroke="#0b2e23" strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="118" cy="284" r="11" fill="#10b981" opacity=".35" />
        <circle cx="222" cy="284" r="11" fill="#10b981" opacity=".35" />
        <rect x="128" y="322" width="84" height="26" rx="13" fill="#064e3b" />
        <text x="170" y="340" textAnchor="middle" fontSize="14" fontWeight="700" fill="#a7f3d0">Silent Panda</text>
      </g>

      {/* owl */}
      <g>
        <path d="M356 214l-16-34 40 16zM452 214l16-34-40 16z" fill="#065f46" />
        <ellipse cx="404" cy="272" rx="72" ry="72" fill="#10b981" />
        <ellipse cx="404" cy="302" rx="42" ry="38" fill="#a7f3d0" />
        <circle cx="376" cy="256" r="24" fill="#f8fafc" />
        <circle cx="432" cy="256" r="24" fill="#f8fafc" />
        <circle cx="378" cy="258" r="10" fill="#0b2e23" />
        <circle cx="430" cy="258" r="10" fill="#0b2e23" />
        <circle cx="381" cy="254" r="3.5" fill="#f8fafc" />
        <circle cx="433" cy="254" r="3.5" fill="#f8fafc" />
        <path d="M404 272l-11 12h22z" fill="#f59e0b" />
        <path d="M336 286q-22 14-10 36M472 286q22 14 10 36" stroke="#065f46" strokeWidth="14" fill="none" strokeLinecap="round" />
        <rect x="356" y="336" width="96" height="26" rx="13" fill="#064e3b" />
        <text x="404" y="354" textAnchor="middle" fontSize="14" fontWeight="700" fill="#a7f3d0">Emerald Owl</text>
      </g>
    </svg>
  )
}
