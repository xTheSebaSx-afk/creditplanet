import { Outlet } from "react-router-dom";

import { mockCurrentUser } from "@/mocks/users.mock";
import DashboardHeader from "./DashboardHeader";
import DashboardNav from "./DashboardNav";

function DashboardLayout() {
  return (
    <div className="flex h-dvh flex-col">
      <DashboardHeader user={mockCurrentUser} />

      <div
        className="
          flex flex-1 flex-col
          min-h-0 min-w-0
          overflow-hidden
          bg-[#f0f5fd]
          md:flex-row
        "
      >
        <DashboardNav />

        <main
          className="
            flex-1
            min-h-0 min-w-0
            overflow-y-auto
            bg-[#f5f8fd]
            p-4 md:p-6
          "
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
