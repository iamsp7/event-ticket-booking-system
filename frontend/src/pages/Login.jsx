import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LoaderCircle, ArrowRight, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/errorHandler";
import AuthLayout from "../layouts/AuthLayout";
import FormInput from "../components/FormInput";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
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

    setLoading(true);
    setError("");

    try {
      const user = await login({
        email: form.email.trim(),
        password: form.password,
      });

      toast.success("Welcome back!");

      navigate(
        user.role === "ADMIN" ? "/admin" : "/events",
        { replace: true }
      );

    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to sign in")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue to Eventify."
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
          placeholder="Enter your password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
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
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight size={18} />
            </>
          )}
        </button>

      </form>

      <p className="text-center text-sm text-zinc-400 mt-8">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="text-violet-400 hover:text-violet-300 font-medium"
        >
          Create account
        </Link>
      </p>

    </AuthLayout>
  );
}