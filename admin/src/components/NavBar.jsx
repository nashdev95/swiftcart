import { UserButton } from "@clerk/clerk-react";
import {
  ClipboardListIcon,
  HomeIcon,
  PanelLeftIcon,
  ShoppingBagIcon,
  UsersIcon,
} from "lucide-react";
import React from "react";
import { useLocation } from "react-router";
import NAVIGATION from "./NAVIGATION";
import ThemeSelector from "./ThemeSelector";

function NavBar() {
  const location = useLocation();

  return (
    <div className="navbar w-full bg-base-300">
      <label
        htmlFor="my-drawer"
        className="btn btn-square btn-ghost "
        aria-label="open sidebar"
      >
        <PanelLeftIcon className="size-5" />
      </label>

      <div className="flex-1 px-4">
        <h1 className="text-xl font-bold">
          {NAVIGATION.find((item) => item.path === location.pathname)?.name ||
            "Dashboard"}
        </h1>
      </div>
      <div className="flex-none flex items-center gap-4 mr-4">
        {/* flex items-center ensures vertical centering */}
        {/* gap-4 adds space between the selector and the profile */}
        <ThemeSelector />

        <div className="flex items-center"></div>
      </div>
    </div>
  );
}

export default NavBar;
