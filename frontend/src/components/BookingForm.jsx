import { useState } from "react";

import {
  Minus,
  Plus,
  Ticket,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import { formatPrice } from "../utils/formatters";

export default function BookingForm({
  event,
  onBook,
  loading,
}) {
  const [quantity, setQuantity] = useState(1);

  const soldOut = event.seats_available <= 0;

  const eventEnded =
    new Date(event.event_datetime).getTime() <= Date.now();

  const totalPrice =
    Math.round(Number(event.ticket_price) * 100) *
    quantity / 100;

  const bookingDisabled =
    soldOut ||
    eventEnded ||
    loading ||
    quantity > event.seats_available;

  const buttonClass = `
    flex h-11 w-11 items-center justify-center
    rounded-xl border border-white/10
    bg-white/5 hover:bg-white/10
    disabled:opacity-30
    disabled:cursor-not-allowed transition
  `;

  const handleSubmit = () => {
    if (!bookingDisabled) {
      onBook(quantity);
    }
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-[#14141e] p-6 sm:p-8 space-y-6">

      <div>
        <h2 className="text-xl font-bold">
          Book tickets
        </h2>

        <p className="text-sm text-zinc-400 mt-1">
          Reserve your spot at this event.
        </p>
      </div>

      <div>
        <p className="text-sm text-zinc-500">
          Price per ticket
        </p>

        <p className="text-3xl font-bold mt-1">
          {formatPrice(event.ticket_price)}
        </p>
      </div>

      <div className="border-t border-white/10" />

      <div className="space-y-4">

        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">
            Number of tickets
          </span>

          <span className="text-xs text-zinc-500">
            {event.seats_available} available
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-white/10 p-3">

          <button
            type="button"
            aria-label="Decrease tickets"
            disabled={
              quantity <= 1 ||
              soldOut ||
              eventEnded ||
              loading
            }
            onClick={() =>
              setQuantity((previous) => previous - 1)
            }
            className={buttonClass}
          >
            <Minus size={20} />
          </button>

          <span
            data-testid="ticket-quantity"
            className="text-2xl font-bold tabular-nums"
          >
            {soldOut ? 0 : quantity}
          </span>

          <button
            type="button"
            aria-label="Increase tickets"
            disabled={
              quantity >= event.seats_available ||
              eventEnded ||
              loading
            }
            onClick={() =>
              setQuantity((previous) => previous + 1)
            }
            className={buttonClass}
          >
            <Plus size={20} />
          </button>

        </div>
      </div>

      <div className="border-t border-white/10" />

      <div className="flex items-center justify-between">

        <span className="text-zinc-400">
          Total amount
        </span>

        <span
          data-testid="total-price"
          className="text-2xl font-bold text-violet-400"
        >
          {formatPrice(soldOut ? 0 : totalPrice)}
        </span>

      </div>

      <button
        type="button"
        disabled={bookingDisabled}
        onClick={handleSubmit}
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-500 py-4 font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <LoaderCircle
              size={20}
              className="animate-spin"
            />
            Booking tickets...
          </>
        ) : soldOut ? (
          "Sold out"
        ) : eventEnded ? (
          "Event ended"
        ) : (
          <>
            <Ticket size={20} />
            Confirm booking
          </>
        )}
      </button>

      <p className="flex items-center justify-center gap-2 text-xs text-zinc-500">
        <ShieldCheck size={16} />
        Subject to seat availability
      </p>

    </section>
  );
}