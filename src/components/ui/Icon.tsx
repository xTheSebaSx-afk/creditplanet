import type { ComponentType, SVGProps } from "react";

interface IconProps extends SVGProps<SVGSVGElement> {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  backgroundClassName?: string;
}

function Icon({
  icon: IconComponent,
  className = "",
  backgroundClassName = "bg-icon-background",
  color = "currentColor",
  ...props
}: IconProps) {
  return (
    <div className="mr-2">
      <div
        className={`
          rounded-full
          flex items-center justify-center
          shrink-0 p-2
          ${backgroundClassName}
        `}
      >
        <IconComponent {...props} className={className} color={color} />
      </div>
    </div>
  );
}

export default Icon;
