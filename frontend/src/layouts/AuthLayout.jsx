import { Ticket, Music, CalendarDays, Mic } from "lucide-react";
import { Link } from "react-router-dom";

export default function AuthLayout({
  title,
  subtitle,
  children,
}) {
  return (
    <div className="min-h-screen bg-[#09090f] text-white grid lg:grid-cols-2">

      {/* Branding Section */}

      <div className="hidden lg:flex relative overflow-hidden flex-col justify-between p-14 bg-[#10101b]">

        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/20 blur-[150px] rounded-full" />

        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-600/20 blur-[120px] rounded-full" />

        <Link
          to="/"
          className="relative flex items-center gap-3 text-2xl font-bold"
        >
          <Ticket className="text-violet-400" size={32} />
          eventify.
        </Link>

        <div className="relative max-w-lg">

          <span className="text-violet-400 text-sm font-semibold tracking-widest uppercase">
            Your next experience awaits
          </span>

          <h1 className="text-6xl font-bold leading-tight mt-6">
            Life happens
            <span className="block text-violet-400">
              live.
            </span>
          </h1>

          <p className="text-zinc-400 text-lg leading-relaxed mt-6">
            Discover incredible events, book your tickets
            and make unforgettable memories.
          </p>

          <div className="flex gap-4 mt-10">
            {[Music, Mic, CalendarDays].map((Icon, index) => (
              <div
                key={index}
                className="p-4 rounded-2xl bg-white/5 border border-white/10"
              >
                <Icon className="text-violet-400" size={24} />
              </div>
            ))}
          </div>

        </div>

        <p className="relative text-sm text-zinc-500">
          © {new Date().getFullYear()} Eventify.
          All rights reserved.
        </p>
      </div>

      {/* Authentication Section */}

      <div className="flex items-center justify-center p-6 sm:p-12">

        <div className="w-full max-w-md">

          <Link
            to="/"
            className="lg:hidden flex items-center gap-2 text-2xl font-bold mb-10"
          >
            <Ticket className="text-violet-400" />
            eventify.
          </Link>

          <h2 className="text-3xl font-bold tracking-tight">
            {title}
          </h2>

          <p className="text-zinc-400 mt-2 mb-8">
            {subtitle}
          </p>

          {children}

        </div>
      </div>
    </div>
  );
}