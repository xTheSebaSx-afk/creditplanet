
import type { ComponentType, SVGProps } from "react";

interface IconProps extends SVGProps<SVGSVGElement> {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  containerClassName?: string;
}

function Icon({
  icon: IconComponent,
  className = "",
  containerClassName = "",
  color = "currentColor",
  ...props
}: IconProps) {
  return (
    <div className="mr-2">
      <div
        className={`
          rounded-full bg-[#edefff]
          flex items-center justify-center
          shrink-0 p-2
          ${containerClassName}
        `}
      >
        <IconComponent
          {...props}
          className={className}
          color={color}
        />
      </div>
    </div>
  );
}

export default Icon;
