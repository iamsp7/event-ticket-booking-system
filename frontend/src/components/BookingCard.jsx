import {
  Ticket,
  CalendarDays,
  MapPin,
  Clock,
  XCircle,
} from "lucide-react";

import {
  formatDate,
  formatTime,
  formatPrice,
} from "../utils/formatters";

export default function BookingCard({
  booking,
  event,
  onCancel,
}) {
  const confirmed = booking.status === "CONFIRMED";

  const cancelled = booking.status === "CANCELLED";

  const eventStarted =
    event &&
    new Date(event.event_datetime).getTime() <= Date.now();

  const canCancel =
    confirmed &&
    event &&
    !eventStarted;

  return (
    <article className="rounded-2xl border border-white/10 bg-[#14141e] p-5 sm:p-6 space-y-5">

      {/* Booking Header */}

      <div className="flex flex-wrap items-start gap-4">

        <div className="rounded-2xl bg-violet-500/10 p-4">
          <Ticket
            size={30}
            className="text-violet-400"
          />
        </div>

        <div className="flex-1 min-w-0">

          <p className="text-xs text-zinc-500 mb-1">
            {event?.category || "Event ticket"}
          </p>

          <h2 className="text-xl font-semibold">
            {event?.name || "Event unavailable"}
          </h2>

          {event && (
            <div className="flex flex-wrap gap-4 mt-3 text-sm text-zinc-400">

              <span className="flex items-center gap-2">
                <CalendarDays size={15} />
                {formatDate(event.event_datetime)}
              </span>

              <span className="flex items-center gap-2">
                <Clock size={15} />
                {formatTime(event.event_datetime)}
              </span>

              <span className="flex items-center gap-2">
                <MapPin size={15} />
                {event.venue}
              </span>

            </div>
          )}

        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-xs font-semibold border ${
            confirmed
              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
              : cancelled
                ? "bg-red-500/10 text-red-400 border-red-500/20"
                : "bg-zinc-500/10 text-zinc-400 border-white/10"
          }`}
        >
          {booking.status}
        </span>

      </div>

      <div className="border-t border-white/10" />

      {/* Booking Information */}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">

        <div>
          <p className="text-xs text-zinc-500">
            Tickets
          </p>

          <p
            data-testid="booking-tickets"
            className="text-lg font-semibold mt-1"
          >
            {booking.tickets}
          </p>
        </div>

        <div>
          <p className="text-xs text-zinc-500">
            Total amount
          </p>

          <p className="text-lg font-semibold mt-1 text-violet-400">
            {formatPrice(booking.total_price)}
          </p>
        </div>

        <div>
          <p className="text-xs text-zinc-500">
            Booked on
          </p>

          <p className="text-sm font-medium mt-1">
            {formatDate(booking.booked_at)}
          </p>
        </div>

      </div>

      <div className="border-t border-white/10" />

      {/* Booking Actions */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="min-w-0">

          <p className="text-xs text-zinc-500">
            Booking reference
          </p>

          <p className="text-xs text-zinc-400 font-mono break-all mt-1">
            {booking.id}
          </p>

        </div>

        {canCancel && (
          <button
            type="button"
            onClick={() => onCancel(booking)}
            className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/15 transition"
          >
            <XCircle size={17} />
            Cancel booking
          </button>
        )}

        {confirmed && eventStarted && (
          <span className="text-xs text-zinc-500">
            Event already started
          </span>
        )}

        {cancelled && (
          <span className="text-xs text-zinc-500">
            Reservation cancelled
          </span>
        )}

      </div>

    </article>
  );
}