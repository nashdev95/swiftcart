import React from "react";
import { Outlet } from "react-router";
import NavBar from "../components/NavBar";
import SideBar from "../components/SideBar";
import { useUser } from "../context/AuthContext";
import AdminOnlyNotice from "../components/AdminOnlyNotice";

function DashboardLayout() {
  const { user, isLoaded } = useUser();

  if (!isLoaded) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-base-100">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  const isAdmin = user?.role === "admin";

  return (
    <div className="drawer lg:drawer-open">
      <input
        id="my-drawer"
        type="checkbox"
        className="drawer-toggle"
        defaultChecked
      />
      <div className="drawer-content">
        <NavBar />
        <main className="p-8">
          {isAdmin ? <Outlet /> : <AdminOnlyNotice />}
        </main>
      </div>
      <SideBar />
    </div>
  );
}

export default DashboardLayout;
