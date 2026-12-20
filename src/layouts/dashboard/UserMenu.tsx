import { ArrowDown, Bell } from "@/assets/icons";
import type { User } from "@/types/user.types";

type UserMenuProps = {
  user: User
};

function UserMenu({ user }: UserMenuProps) {
  return (
    <div className="flex items-center gap-3 shrink-0">
      <Bell
        className="size-5 md:size-7"
        color="var(--color-primary)"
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
          {user.fullName}
        </span>

        <p className="text-sm text-muted">
          Miembro
        </p>
      </div>

      <ArrowDown className="size-4" />
    </div>
  );
}

export default UserMenu;
