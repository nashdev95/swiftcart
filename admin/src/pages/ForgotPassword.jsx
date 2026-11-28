import React, { useState } from "react";
import { Link } from "react-router";
import { toast } from "react-hot-toast";
import { forgotPassword } from "../lib/api";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await forgotPassword(email);
      if (data.success) {
        toast.success("Reset link sent!");
        setSubmitted(true);
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Something went wrong.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-theme="forest"
      className="min-h-screen flex items-center justify-center bg-base-300 p-4"
    >
      <div className="card w-full max-w-md bg-base-100 shadow-xl border border-white/5">
        <div className="card-body p-8 lg:p-10">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-black text-primary tracking-tight mb-2">
              Reset Password
            </h1>
            <p className="text-sm text-base-content/60 leading-relaxed">
              {!submitted
                ? "Enter your registered email address to receive a secure password recovery link."
                : "A recovery link has been sent to your inbox. Please check your email to proceed."}
            </p>
          </div>

          {/* Error Alert - Matching Login Style */}
          {error && (
            <div className="alert alert-error text-xs py-2 mb-4 animate-pulse">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="stroke-current shrink-0 h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {!submitted ? (
            <form onSubmit={handleSubmit}>
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text font-bold text-base-content/80">
                    Email Address
                  </span>
                </label>
                <input
                  type="email"
                  placeholder="admin@swiftcart.com"
                  className="input input-bordered w-full bg-base-200 focus:input-primary transition-all"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-control mt-8">
                <button
                  type="submit"
                  className={`btn btn-primary btn-block text-lg font-bold uppercase tracking-widest ${
                    loading ? "loading" : ""
                  }`}
                  disabled={loading}
                >
                  {loading ? "" : "Send Reset Link"}
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center py-4">
              <div className="flex justify-center mb-6">
                <div className="bg-primary/10 p-4 rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-12 w-12 text-primary"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </div>
              </div>
              <button
                onClick={() => setSubmitted(false)}
                className="btn btn-outline btn-primary btn-sm"
              >
                Resend Email
              </button>
            </div>
          )}

          <div className="divider opacity-50 mt-8 text-xs">BACK TO SAFETY</div>

          <div className="text-center">
            <Link
              to="/login"
              className="link link-primary font-bold text-sm tracking-wide"
            >
              Return to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
