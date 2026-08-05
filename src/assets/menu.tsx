const Menu = (props: { className?: string; color?: string }) => {
  const color = props.color ?? "#06060c";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      className={props.className}
    >
      <path fill={color} d="M3 18v-2h18v2zm0-5v-2h18v2zm0-5V6h18v2z"></path>
    </svg>
  );
};

export default Menu;
