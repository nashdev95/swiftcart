import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router";
import { toast } from "react-hot-toast";
import { resetPassword } from "../lib/api"; // The API call we added earlier

function ResetPassword() {
  const { token } = useParams(); // Automatically grabs the token from the URL
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      return setError("Passwords do not match.");
    }

    setLoading(true);
    try {
      // Passes the token from URL and the password from the input
      const data = await resetPassword({ token, password });

      if (data.success) {
        toast.success("Password updated! Please login.");
        navigate("/login", { replace: true });
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Link is invalid or expired.";
      setError(msg);
      toast.error(msg);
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
        <form className="card-body p-8 lg:p-10" onSubmit={handleSubmit}>
          <div className="text-center mb-8">
            <h1 className="text-4xl font-black text-primary tracking-tight mb-2">
              New Password
            </h1>
            <p className="text-sm text-base-content/60 leading-relaxed">
              Authorization successful. Please enter a strong new password to
              secure your SwiftCart account.
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="alert alert-error text-xs py-2 mb-4">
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

          <div className="form-control w-full">
            <label className="label">
              <span className="label-text font-bold text-base-content/80">
                New Password
              </span>
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className="input input-bordered w-full bg-base-200 focus:input-primary transition-all"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="form-control w-full mt-4">
            <label className="label">
              <span className="label-text font-bold text-base-content/80">
                Confirm Password
              </span>
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className="input input-bordered w-full bg-base-200 focus:input-primary transition-all"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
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
              {loading ? "" : "Update Password"}
            </button>
          </div>

          <div className="text-center mt-8">
            <Link to="/login" className="link link-primary font-bold text-sm">
              Cancel and Return
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;
