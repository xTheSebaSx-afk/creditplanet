const Planet = (props: { className?: string }) => {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" className={props.className}>
      <defs>
        <radialGradient id="p" cx="35%" cy="30%">
          <stop offset="0%" stopColor="#8be9ff" />
          <stop offset="100%" stopColor="#2563eb" />
        </radialGradient>
        <linearGradient id="r" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9cf" />
          <stop offset="50%" stopColor="#2dd4bf" />
          <stop offset="100%" stopColor="#0891b2" />
        </linearGradient>
        <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow
            dx="0"
            dy="5"
            stdDeviation="6"
            floodColor="#0f172a"
            floodOpacity=".35"
          />
        </filter>
        <mask id="cut">
          <rect width="512" height="512" fill="white" />
          <circle cx="256" cy="256" r="135" fill="black" />
        </mask>
      </defs>
      <ellipse
        cx="256"
        cy="256"
        rx="205"
        ry="55"
        transform="rotate(-18 256 256)"
        stroke="url(#r)"
        strokeWidth="24"
        fill="none"
        filter="url(#shadow)"
        mask="url(#cut)"
      />
      <circle cx="256" cy="256" r="135" fill="url(#p)" />
      <ellipse
        cx="215"
        cy="205"
        rx="60"
        ry="85"
        transform="rotate(-20 215 205)"
        fill="white"
        opacity=".18"
      />
      <path
        d="M180 210c30-25 70-15 72 12-18 6-30 25-58 22-20-2-26-19-14-34zm110-25c25-10 48 6 42 24-8 22-42 27-56 9-10-13-2-28 14-33zm12 120c30-8 55 10 50 34-6 28-48 40-70 22-21-17-8-49 20-56z"
        fill="#1d4ed8"
        opacity=".25"
      />
      <path
        d="M58 300 A205 55 -18 0 0 454 212"
        stroke="url(#r)"
        strokeWidth="24"
        strokeLinecap="round"
        fill="none"
        filter="url(#shadow)"
      />
      <ellipse
        cx="320"
        cy="235"
        rx="130"
        ry="30"
        transform="rotate(-18 320 235)"
        fill="none"
        stroke="white"
        strokeOpacity=".18"
        strokeWidth="3"
      />
    </svg>
  );
};

export default Planet;
