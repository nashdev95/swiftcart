import React from "react";

function AdminOnlyNotice() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-base-300 p-4">
      <div className="card w-full max-w-md bg-base-100 shadow-2xl border border-white/5 text-center">
        <div className="card-body p-10 flex flex-col items-center">
          {/* Icon Container */}
          <div className="bg-primary/10 p-6 rounded-full mb-8 transition-all duration-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-20 w-20 text-error animate-pulse"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>

          <h1 className="text-3xl font-black text-primary mb-4 tracking-tight">
            ADMINS ONLY
          </h1>

          <p className="text-base-content/70 leading-relaxed mb-8">
            This page is restricted to administrators. If you believe this is an
            error, please contact the site owner.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminOnlyNotice;
