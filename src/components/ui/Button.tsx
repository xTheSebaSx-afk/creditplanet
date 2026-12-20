
import type {
  ComponentPropsWithoutRef,
  ReactNode,
} from "react";
import { Link, type LinkProps } from "react-router-dom";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "danger"
  | "white"
  | "form";

interface BaseButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
}

type NativeButtonProps = BaseButtonProps &
  Omit<
    ComponentPropsWithoutRef<"button">,
    keyof BaseButtonProps
  > & {
    to?: never;
  };

type LinkButtonProps = BaseButtonProps &
  Omit<LinkProps, keyof BaseButtonProps>;

type ButtonProps = NativeButtonProps | LinkButtonProps;

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white",

  secondary:
    "bg-transparent text-secondary outline outline-1 outline-secondary-border",

  white: "text-accent bg-surface-soft",

  danger: "bg-action-danger text-white outline",

  form:
    "bg-primary-soft text-accent hover:bg-accent hover:text-primary-soft",
};

function isLinkButton(
  props: ButtonProps,
): props is LinkButtonProps {
  return props.to !== undefined;
}

function Button(props: ButtonProps) {
  const {
    children,
    variant = "primary",
    className = "",
  } = props;

  const styles = `
    inline-flex items-center justify-center gap-2
    px-4 py-2 rounded-lg
    cursor-pointer transition duration-300
    hover:scale-105
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-blue-500
    disabled:opacity-50
    disabled:cursor-not-allowed
    disabled:hover:scale-100
    ${VARIANTS[variant]}
    ${className}
  `;

  if (isLinkButton(props)) {
    const {
      variant: _variant,
      className: _className,
      children: _children,
      ...linkProps
    } = props;

    return (
      <Link {...linkProps} className={styles}>
        {children}
      </Link>
    );
  }

  const {
    to: _to,
    variant: _variant,
    className: _className,
    children: _children,
    type = "button",
    ...buttonProps
  } = props;

  return (
    <button
      {...buttonProps}
      type={type}
      className={styles}
    >
      {children}
    </button>
  );
}

export default Button;
