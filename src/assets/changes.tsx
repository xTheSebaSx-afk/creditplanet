const Changes = (props: { className?: string; color?: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 48 48"
      className={props.className}
    >
      <g
        fill="none"
        stroke={props.color || "currentColor"}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={4}
      >
        <path d="M18 31h20V5"></path>
        <path d="M30 21H10v22m34-32l-6-6l-6 6"></path>
        <path d="m16 37l-6 6l-6-6"></path>
      </g>
    </svg>
  );
};

export default Changes;
