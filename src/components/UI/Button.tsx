import { Link } from "react-router-dom";

type ButtonVariants = "primary" | "secondary" | "danger" | "white" | "form";

type ButtonProps = {
  text: string;
  type: ButtonVariants;
  className?: string;
  link?: string;
  onClick?: (e: any) => void;
};

const variants = {
  primary: "bg-[#2563EB] text-white",
  secondary:
    "bg-transparent text-[#496dfc] outline outline-1 outline-[#99b1fd]",
  white: "text-[#2c5df4] bg-[#fdfdff]",
  danger: "bg-[#FF2D00] text-white outline",
  form: "bg-[#edf4fc] text-[#2c5df4] hover:bg-[#2c5df4] hover:text-[#edf4fc]",
};

function Button({ text, type, className = "", link, onClick }: ButtonProps) {
  const style = `
    inline-flex items-center justify-center
    px-4 py-2 rounded-lg
    cursor-pointer
    transition duration-300 hover:scale-105
    ${variants[type]}
    ${className}
  `;

  if (link) {
    return (
      <Link to={link} className={style} onClick={onClick}>
        {text}
      </Link>
    );
  }

  return (
    <button
      onClick={onClick}
      className={style}
      type={type == "form" ? "submit" : "button"}
    >
      {text}
    </button>
  );
}

export default Button;
