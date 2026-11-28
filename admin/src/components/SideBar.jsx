import { ShoppingBagIcon, LogOutIcon } from "lucide-react";
import React from "react";
import { Link, useLocation } from "react-router";
import NAVIGATION from "./NAVIGATION";
import { useUser } from "../context/AuthContext"; // Swapped to Custom Auth
import { logoutUser } from "../lib/api";

function SideBar() {
  const location = useLocation();
  const { user, isSignedIn, isLoaded, logout } = useUser();

  const handleLogout = async () => {
    try {
      // 1. Clear the HTTP-Only cookie on the backend
      await logoutUser();
    } catch (error) {
      console.error("Backend logout failed:", error);
    } finally {
      // 2. Clear local React state
      logout();
      // 3. Hard redirect to login to clear any cached data
      window.location.replace("/login");
    }
  };

  return (
    <div className="drawer-side z-50">
      <label
        htmlFor="my-drawer"
        aria-label="close sidebar"
        className="drawer-overlay"
      ></label>

      <div className="flex min-h-full flex-col items-start bg-base-200 w-64 border-r border-white/5">
        {/* Logo Section */}
        <div className="p-6 w-full shrink-0">
          <div className="flex items-center gap-3">
            <div className="size-10 bg-primary rounded-xl flex items-center justify-center shrink-0 shadow-lg">
              <ShoppingBagIcon className="w-6 h-6 text-primary-content" />
            </div>
            <span className="font-black text-xl tracking-tight text-primary">
              SwiftCart
            </span>
          </div>
        </div>

        {/* Navigation List */}
        <ul className="menu flex-grow flex flex-col w-full gap-2 p-4 overflow-y-auto">
          {NAVIGATION.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-4 p-3 rounded-xl transition-all font-semibold ${
                    isActive
                      ? "bg-primary text-primary-content shadow-md"
                      : "hover:bg-base-300 text-base-content/70 hover:text-primary"
                  }`}
                >
                  <span
                    className={
                      isActive ? "text-primary-content" : "text-primary/70"
                    }
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Custom Auth User & Logout Section */}
        <div className="w-full p-4 mt-auto bg-base-300/50 border-t border-white/5 shrink-0">
          {!isLoaded ? (
            <div className="animate-pulse flex flex-col gap-4">
              <div className="h-10 bg-base-100 rounded-full w-full"></div>
              <div className="h-8 bg-base-100 rounded w-full"></div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {isSignedIn && user && (
                <div className="flex items-center gap-3 px-2">
                  <div className="avatar shrink-0">
                    <div className="w-10 h-10 rounded-full bg-primary text-primary-content flex items-center justify-center font-bold shadow-md">
                      {/* Using custom user field */}
                      {user.firstName?.charAt(0) || "A"}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate leading-none mb-1">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-[10px] opacity-40 uppercase tracking-widest font-black">
                      {user.role}
                    </p>
                  </div>
                </div>
              )}

              <button
                onClick={handleLogout}
                className="btn btn-ghost btn-sm flex items-center justify-start gap-4 text-error hover:bg-error/10 border-none w-full px-2"
              >
                <LogOutIcon className="size-5 shrink-0" />
                <span className="font-bold">Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SideBar;
