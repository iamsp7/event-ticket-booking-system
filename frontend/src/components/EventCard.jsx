import { Link } from "react-router-dom";

import {
  Music,
  Trophy,
  Mic,
  Code2,
  Palette,
  CalendarDays,
  MapPin,
  Users,
  ArrowUpRight,
  Ticket,
} from "lucide-react";

import {
  formatPrice,
  formatDate,
  formatTime,
} from "../utils/formatters";

const categoryStyles = {
  music: {
    icon: Music,
    background: "from-violet-900 to-indigo-950",
  },
  sports: {
    icon: Trophy,
    background: "from-emerald-900 to-teal-950",
  },
  comedy: {
    icon: Mic,
    background: "from-pink-900 to-rose-950",
  },
  technology: {
    icon: Code2,
    background: "from-blue-900 to-cyan-950",
  },
  art: {
    icon: Palette,
    background: "from-orange-900 to-amber-950",
  },
};

export default function EventCard({ event }) {
  const soldOut = event.seats_available <= 0;

  const category = categoryStyles[
    event.category?.toLowerCase()
  ] || {
    icon: Ticket,
    background: "from-zinc-800 to-zinc-950",
  };

  const CategoryIcon = category.icon;

  return (
    <article className="group overflow-hidden rounded-2xl border border-white/10 bg-[#14141e] transition hover:border-violet-500/40 hover:-translate-y-1">

      {/* Category Banner */}

      <div
        className={`relative h-44 bg-linear-to-br ${category.background} flex items-center justify-center overflow-hidden`}
      >
        <CategoryIcon
          size={80}
          strokeWidth={1}
          className="text-white/40 group-hover:scale-110 transition-transform duration-300"
        />

        <span className="absolute top-4 left-4 rounded-full bg-black/30 px-3 py-1.5 text-xs font-medium backdrop-blur-md">
          {event.category}
        </span>

        {soldOut && (
          <span className="absolute top-4 right-4 rounded-full bg-red-500/20 border border-red-500/30 px-3 py-1.5 text-xs text-red-300">
            Sold out
          </span>
        )}
      </div>

      {/* Event Information */}

      <div className="p-5">

        <p className="text-xs text-zinc-500 mb-2">
          {event.event_code}
        </p>

        <h2 className="text-xl font-semibold truncate mb-4">
          {event.name}
        </h2>

        <div className="space-y-3 text-sm text-zinc-400">

          <div className="flex items-center gap-2.5">
            <CalendarDays
              size={17}
              className="text-violet-400 shrink-0"
            />

            <span>
              {formatDate(event.event_datetime)} ·{" "}
              {formatTime(event.event_datetime)}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <MapPin
              size={17}
              className="text-violet-400 shrink-0"
            />
            <span>{event.venue}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <Users
              size={17}
              className="text-violet-400 shrink-0"
            />

            <span
              className={
                soldOut
                  ? "text-red-400"
                  : event.seats_available <= 10
                    ? "text-amber-400"
                    : "text-emerald-400"
              }
            >
              {event.seats_available} seats available
            </span>
          </div>

        </div>

        {/* Price and Action */}

        <div className="mt-5 pt-5 border-t border-white/10 flex items-center justify-between gap-3">

          <div>
            <p className="text-xs text-zinc-500">
              Per ticket
            </p>

            <p className="text-2xl font-bold">
              {formatPrice(event.ticket_price)}
            </p>
          </div>

          <Link
            to={`/events/${encodeURIComponent(event.event_code)}`}
            className="flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 px-4 py-2.5 text-sm font-medium transition"
          >
            View event
            <ArrowUpRight size={16} />
          </Link>

        </div>

      </div>
    </article>
  );
}