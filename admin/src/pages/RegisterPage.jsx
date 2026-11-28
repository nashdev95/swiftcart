import React, { useState } from "react";
import { Link } from "react-router";
import { registerUser } from "../lib/api";
import EmailVerification from "../components/EmailVerification";

function RegisterPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });

  const [verifiedEmail, setVerifiedEmail] = useState(""); // Add this state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false); // State to toggle view

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await registerUser(formData);

      // SAVE THE EMAIL TO A SEPARATE STATE FIRST
      setVerifiedEmail(formData.email);

      // NOW CLEAR THE FORM
      setFormData({ firstName: "", lastName: "", email: "", password: "" });
      setIsSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  // Update your conditional return:
  if (isSubmitted) {
    return <EmailVerification email={verifiedEmail} />; // Use the saved email
  }

  return (
    <div
      data-theme="forest"
      className="min-h-screen flex items-center justify-center bg-base-300 p-4"
    >
      {/* Centered Card Sheet */}
      <div className="card w-full max-w-lg bg-base-100 shadow-xl border border-white/5">
        <form className="card-body p-8 lg:p-10" onSubmit={handleSubmit}>
          {/* Header Section */}
          <div className="text-center mb-6">
            <h1 className="text-4xl font-black text-primary tracking-tight mb-2">
              Join SwiftCart
            </h1>
            <p className="text-sm text-base-content/60 leading-relaxed px-4">
              Create your admin account to start managing products, tracking
              sales, and growing your business.
            </p>
          </div>

          {error && (
            <div className="alert alert-error text-xs py-2 mb-4">
              <span>{error}</span>
            </div>
          )}

          {/* Responsive Name Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text font-bold text-base-content/80">
                  First Name
                </span>
              </label>
              <input
                name="firstName"
                type="text"
                placeholder="Boateng"
                className="input input-bordered w-full bg-base-200 focus:input-primary"
                required
                onChange={handleChange}
              />
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text font-bold text-base-content/80">
                  Last Name
                </span>
              </label>
              <input
                name="lastName"
                type="text"
                placeholder="Nash"
                className="input input-bordered w-full bg-base-200 focus:input-primary"
                required
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Email Field */}
          <div className="form-control mt-4">
            <label className="label">
              <span className="label-text font-bold text-base-content/80">
                Email Address
              </span>
            </label>
            <input
              name="email"
              type="email"
              placeholder="admin@swiftcart.com"
              className="input input-bordered w-full bg-base-200 focus:input-primary"
              required
              onChange={handleChange}
            />
          </div>

          {/* Password Field */}
          <div className="form-control mt-4">
            <label className="label">
              <span className="label-text font-bold text-base-content/80">
                Password
              </span>
            </label>
            <input
              name="password"
              type="password"
              placeholder="••••••••"
              className="input input-bordered w-full bg-base-200 focus:input-primary"
              required
              onChange={handleChange}
            />
            <label className="label">
              <span className="label-text-alt text-base-content/40 italic">
                Must be at least 8 characters with numbers & symbols.
              </span>
            </label>
          </div>

          {/* Submit Button */}
          <div className="form-control mt-8">
            <button
              className={`btn btn-primary btn-block text-lg font-bold uppercase tracking-widest ${loading ? "loading" : ""}`}
              type="submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Register"}
            </button>
          </div>

          {/* Footer Link */}
          <div className="text-center mt-8">
            <p className="text-sm text-base-content/60">
              Already have an account?
              <Link to="/login" className="ml-2 link link-primary font-bold">
                Login Here
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RegisterPage;
