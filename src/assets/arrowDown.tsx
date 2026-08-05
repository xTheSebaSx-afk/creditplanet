import React from "react";

const ArrowDown = (props: { className?: string, color?: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      className={props.className}
    >
      <path
        fill={props.color || "currentColor"}
        fillRule="evenodd"
        d="m6 7l6 6l6-6l2 2l-8 8l-8-8z"
      ></path>
    </svg>
  );
};

export default ArrowDown;
