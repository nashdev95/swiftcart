import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useUser } from "../context/AuthContext";
import axiosInstance from "../lib/axios";

const EmailVerification = ({ email }) => {
  const navigate = useNavigate();
  const { refreshUser, user } = useUser();
  const [status, setStatus] = useState("pending"); // pending, success, or error
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    // 1. Function to poll the backend for verification status
    const pollVerification = async () => {
      try {
        // 1. Use the specific verification endpoint
        const { data } = await axiosInstance.post("/auth/isVerified", {
          email: email || user?.email,
        });

        // 2. Check the specific flag your checkUserVerification controller returns
        if (data.success && data.isVerified === true) {
          setStatus("success");

          // 1. Wait for the global state to actually flip to true
          const success = await refreshUser();

          // 2. Only navigate if the AuthContext now confirms we are signed in
          if (success) {
            setTimeout(() => {
              navigate("/dashboard", { replace: true });
            }, 2000);
          }
        }
      } catch (error) {
        // 403 or 404 errors from your controller will land here
        console.log("Still waiting for verification...");
      }
    };

    // 3. Set up the interval (Poll every 4 seconds)
    const interval = setInterval(pollVerification, 4000);

    // Initial check immediately on mount
    pollVerification();

    // 4. Cleanup: Stop polling when component unmounts or status changes
    return () => clearInterval(interval);
  }, [navigate, refreshUser]);

  const handleResendEmail = async () => {
    try {
      setIsResending(true);
      // Replace with your actual resend-verification endpoint
      await axiosInstance.post("/auth/resend-verification", { email });
      alert("Verification email resent! Please check your inbox.");
    } catch (error) {
      alert("Failed to resend email. Please try again later.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div
      data-theme="forest"
      className="min-h-screen flex items-center justify-center bg-base-300 p-4"
    >
      <div className="card w-full max-w-md bg-base-100 shadow-2xl border border-white/5 text-center">
        <div className="card-body p-10 flex flex-col items-center">
          {/* Icon Container */}
          <div className="bg-primary/10 p-6 rounded-full mb-8 transition-all duration-500">
            {status === "success" ? (
              // Success Checkmark
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-20 w-20 text-success animate-bounce"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            ) : (
              // Pulsing Email Icon
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-20 w-20 text-primary animate-pulse"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            )}
          </div>

          <h1 className="text-3xl font-black text-primary mb-4 tracking-tight">
            {status === "success" ? "Email Verified!" : "Activate Your Email"}
          </h1>

          <p className="text-base-content/70 leading-relaxed mb-8">
            {status === "success" ? (
              "Your account is now active. Redirecting you to the dashboard..."
            ) : (
              <>
                We've sent an activation link to: <br />
                <span className="text-primary font-bold">
                  {email || user?.email}
                </span>
              </>
            )}
          </p>

          {/* Action Area */}
          {status !== "success" ? (
            <div className="flex flex-col gap-4 w-full">
              <div className="flex items-center justify-center gap-3 py-2 px-4 bg-base-200 rounded-full text-xs text-base-content/60">
                <span className="loading loading-spinner loading-xs text-primary"></span>
                Waiting for you to click the link...
              </div>

              <div className="divider opacity-20 text-[10px] uppercase font-bold tracking-widest">
                or
              </div>

              <button
                onClick={handleResendEmail}
                disabled={isResending}
                className={`btn btn-ghost btn-sm text-primary hover:bg-primary/10 ${isResending ? "loading" : ""}`}
              >
                Resend verification email
              </button>
            </div>
          ) : (
            <div className="h-10"></div> // Spacer for success state
          )}
        </div>
      </div>
    </div>
  );
};

export default EmailVerification;
