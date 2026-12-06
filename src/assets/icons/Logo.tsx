const Logo = (props: { className?: string, color1?: string, color2?: string }) => {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 410" className={props.className}>
      <defs>
        <radialGradient id="planet" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#9EEBFF" />
          <stop offset="100%" stopColor="#2563EB" />
        </radialGradient>
        <linearGradient id="ring" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9AFBFF" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
        <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="5" stdDeviation="5" floodOpacity=".35" />
        </filter>
        <mask id="m">
          <rect width="100%" height="100%" fill="white" />
          <circle cx="170" cy="210" r="88" fill="black" />
        </mask>
      </defs>
      <ellipse cx="170" cy="210" rx="140" ry="36" transform="rotate(-24 170 210)" stroke="url(#ring)"
        strokeWidth="18" fill="none" mask="url(#m)" filter="url(#shadow)" />
      <circle cx="170" cy="210" r="88" fill="url(#planet)" />
      <ellipse cx="145" cy="180" rx="35" ry="50" fill="white" opacity=".18"
        transform="rotate(-20 145 180)" />
      <path d="M35 242 A140 36 -24 0 0 305 178" stroke="url(#ring)" strokeWidth="18" fill="none"
        strokeLinecap="round" filter="url(#shadow)" />
      <text x="320" y="245" fontFamily="Poppins,Montserrat,Arial,sans-serif" fontSize="92"
        fontWeight="700" fill={props.color1 || "#0B1B53"}>Credit<tspan fill={props.color2 || "#123EAF"}>Planet</tspan></text>
    </svg>
  )
}

export default Logo