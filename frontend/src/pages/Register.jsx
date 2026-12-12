import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LoaderCircle, ArrowRight, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/errorHandler";
import AuthLayout from "../layouts/AuthLayout";
import FormInput from "../components/FormInput";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (!form.name.trim()) {
      setError("Full name is required");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (form.password.length > 128) {
      setError("Password must not exceed 128 characters");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      toast.success("Account created successfully!");

      navigate("/login", { replace: true });

    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to create account")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Your next unforgettable experience starts here."
    >

      <form onSubmit={handleSubmit} className="space-y-5">

        {error && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
          >
            <AlertCircle size={18} className="shrink-0" />
            {error}
          </div>
        )}

        <FormInput
          label="Full name"
          id="name"
          name="name"
          placeholder="Enter your full name"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
          maxLength={100}
          disabled={loading}
          required
        />

        <FormInput
          label="Email address"
          id="email"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          disabled={loading}
          required
        />

        <FormInput
          label="Password"
          id="password"
          name="password"
          type="password"
          placeholder="Minimum 8 characters"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          maxLength={128}
          disabled={loading}
          required
        />

        <FormInput
          label="Confirm password"
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          maxLength={128}
          disabled={loading}
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 py-3.5 font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <LoaderCircle size={20} className="animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              Create account
              <ArrowRight size={18} />
            </>
          )}
        </button>

      </form>

      <p className="text-center text-sm text-zinc-400 mt-8">
        Already have an account?{" "}
        <Link
          to="/login"
          className="text-violet-400 hover:text-violet-300 font-medium"
        >
          Sign in
        </Link>
      </p>

    </AuthLayout>
  );
}