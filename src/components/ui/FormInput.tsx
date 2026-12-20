
import type {
  ComponentPropsWithoutRef,
  ReactNode,
} from "react";

interface FormInputProps
  extends ComponentPropsWithoutRef<"input"> {
  label: string;
  id: string;
  icon?: ReactNode;
}

function FormInput({
  label,
  id,
  icon,
  className = "",
  ...inputProps
}: FormInputProps) {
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

        <input
          {...inputProps}
          id={id}
          className={`
            focus:outline-0 w-full min-w-0
            ${className}
          `}
        />
      </div>
    </div>
  );
}

export default FormInput;
