import { type ComponentType } from "react";

function Icon({
  icon: Icon,
  className,
  color
}: {
  icon: ComponentType<{
    className?: string;
    color?: string;
  }>,
  className?: string,
  color?: string
}) {
  return (
    <div className="mr-2">
      <div className="rounded-full bg-[#edefff] flex items-center p-2">
        <Icon  className={className} color={color} />
      </div>
    </div>
  );
}

export default Icon;
