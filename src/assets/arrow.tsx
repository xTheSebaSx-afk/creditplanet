const Arrow = (props: { className?: string; color?: string }) => {
  const color = props.color ?? "#729bfb";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      className={props.className}
    >
      <path
        fill={color}
        d="M4 11v2h12l-5.5 5.5l1.42 1.42L19.84 12l-7.92-7.92L10.5 5.5L16 11z"
      ></path>
    </svg>
  );
};

export default Arrow;
