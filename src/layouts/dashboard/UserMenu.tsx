
import { ArrowDown, Bell } from "@/assets/icons";

function UserMenu() {
  return (
    <div className="flex items-center gap-3 shrink-0">
      <Bell
        className="size-5 md:size-7"
        color="#2057bb"
      />

      <img
        src="/user.png"
        alt="Foto de perfil"
        className="
          size-10 md:size-13
          rounded-full object-cover
        "
      />

      <div className="hidden md:block">
        <span className="font-medium">
          Nombre de usuario
        </span>

        <p className="text-sm text-[#8f949f]">
          Miembro
        </p>
      </div>

      <ArrowDown className="size-4" />
    </div>
  );
}

export default UserMenu;
