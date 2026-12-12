import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function FormInput({
  label,
  id,
  type = "text",
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";

  return (
    <div className="space-y-2">

      <label
        htmlFor={id}
        className="block text-sm font-medium text-zinc-300"
      >
        {label}
      </label>

      <div className="relative">

        <input
          {...props}
          id={id}
          type={
            isPassword && showPassword ? "text" : type
          }
          className={`w-full rounded-xl border border-zinc-800
            bg-[#14141e] px-4 py-3.5 text-white
            placeholder:text-zinc-600 outline-none
            focus:border-violet-500 focus:ring-2
            focus:ring-violet-500/20 transition
            disabled:opacity-50
            ${isPassword ? "pr-12" : ""}`}
        />

        {isPassword && (
          <button
            type="button"
            aria-label={
              showPassword ? "Hide password" : "Show password"
            }
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
          >
            {showPassword ? (
              <EyeOff size={19} />
            ) : (
              <Eye size={19} />
            )}
          </button>
        )}

      </div>
    </div>
  );
}