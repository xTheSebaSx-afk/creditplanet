import type { SVGProps } from "react";

function ArrowDown({
  color = "currentColor",
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      aria-hidden="true"
      {...props}
    >
      <path
        fill={color}
        fillRule="evenodd"
        d="m6 7l6 6l6-6l2 2l-8 8l-8-8z"
      ></path>
    </svg>
  );
}

export default ArrowDown;
