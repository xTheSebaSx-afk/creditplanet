
import type {
  ComponentPropsWithoutRef,
  ReactNode,
} from "react";

interface FormSelectProps
  extends ComponentPropsWithoutRef<"select"> {
  label: string;
  id: string;
  icon?: ReactNode;
}

function FormSelect({
  label,
  id,
  icon,
  children,
  className = "",
  ...selectProps
}: FormSelectProps) {
  return (
    <div className="flex flex-col w-full">
      <label
        htmlFor={id}
        className="font-semibold my-2 text-[13px]"
      >
        {label}
      </label>

      <div
        className="
          flex items-center gap-2 sm:gap-3
          border border-input-border
          rounded-lg px-3 sm:px-4 py-3
          focus-within:border-primary
          focus-within:ring-2
          focus-within:ring-primary/20
          transition
        "
      >
        {icon && (
          <div className="shrink-0">
            {icon}
          </div>
        )}

        <select
          {...selectProps}
          id={id}
          className={`
            w-full min-w-0 focus:outline-0
            bg-transparent cursor-pointer
            ${className}
          `}
        >
          {children}
        </select>
      </div>
    </div>
  );
}

export default FormSelect;
