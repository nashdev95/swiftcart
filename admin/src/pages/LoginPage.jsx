import React, { useState } from "react";
import { Link, useNavigate } from "react-router";
import { loginUser } from "../lib/api";
import EmailVerification from "../components/EmailVerification";
import { useUser } from "../context/AuthContext"; // Import your context hook

function LoginPage() {
  const navigate = useNavigate();
  const { setUser, setIsSignedIn } = useUser(); // Get setters from Context

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showVerification, setShowVerification] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await loginUser(formData);

      if (response.success) {
        // --- GLOBAL STATE UPDATE ---
        // This tells the AuthContext the user is logged in instantly
        setUser(response.user);
        setIsSignedIn(true);

        if (response.user && !response.user.isVerified) {
          setShowVerification(true);
        } else {
          // Smooth redirect without a full page refresh
          navigate("/dashboard", { replace: true });
        }
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Invalid credentials.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (showVerification) {
    return <EmailVerification email={formData.email} />;
  }

  return (
    <div
      data-theme="forest"
      className="min-h-screen flex items-center justify-center bg-base-300 p-4"
    >
      <div className="card w-full max-w-md bg-base-100 shadow-xl border border-white/5">
        <form className="card-body p-8 lg:p-10" onSubmit={handleSubmit}>
          <div className="text-center mb-8">
            <h1 className="text-4xl font-black text-primary tracking-tight mb-2">
              SwiftCart Admin
            </h1>
            <p className="text-sm text-base-content/60 leading-relaxed">
              Please sign in to manage your store and view real-time business
              analytics.
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="alert alert-error text-xs py-2 mb-4 animate-bounce">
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
                Email Address
              </span>
            </label>
            <input
              name="email"
              type="email"
              placeholder="admin@swiftcart.com"
              className="input input-bordered w-full bg-base-200 focus:input-primary transition-all"
              required
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-control w-full mt-4">
            <label className="label">
              <span className="label-text font-bold text-base-content/80">
                Password
              </span>
            </label>
            <input
              name="password"
              type="password"
              placeholder="••••••••"
              className="input input-bordered w-full bg-base-200 focus:input-primary transition-all"
              required
              value={formData.password}
              onChange={handleChange}
            />
            <label className="label">
              <Link
                to="/forgot-password"
                className="label-text-alt link link-hover text-base-content/40"
              >
                Forgot password?
              </Link>
            </label>
          </div>

          <div className="form-control mt-8">
            <button
              type="submit"
              className={`btn btn-primary btn-block text-lg font-bold uppercase tracking-widest ${
                loading ? "loading" : ""
              }`}
              disabled={loading}
            >
              {loading ? "" : "Login"}
            </button>
          </div>

          <div className="text-center mt-8">
            <p className="text-sm text-base-content/60">
              Need an admin account?
              <Link to="/register" className="ml-2 link link-primary font-bold">
                Register Now
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

// CRITICAL: Ensure this export is here to prevent the "Requested module does not provide an export named default" error
export default LoginPage;
