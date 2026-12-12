import { useEffect, useRef } from "react";

import {
  TriangleAlert,
  LoaderCircle,
} from "lucide-react";

import { formatPrice } from "../utils/formatters";

export default function CancelBookingModal({
  booking,
  eventName,
  loading,
  onClose,
  onConfirm,
  error,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog || !booking) return;

    const previousFocus = document.activeElement;

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }

    return () => {
      if (typeof dialog.close === "function") {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
      }

      previousFocus?.focus();
    };
  }, [booking]);

  if (!booking) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cancel-booking-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!loading) onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-white/10 bg-[#14141e] p-6 text-white backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >

      <div className="space-y-5">

        <div className="w-fit rounded-2xl bg-red-500/10 p-4">
          <TriangleAlert
            size={30}
            className="text-red-400"
          />
        </div>

        <div>
          <h2
            id="cancel-booking-title"
            className="text-2xl font-bold"
          >
            Cancel booking?
          </h2>

          <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
            Are you sure you want to cancel your
            reservation for{" "}
            <span className="font-medium text-white">
              {eventName || "this event"}
            </span>
            ?
          </p>
        </div>

        <div className="rounded-xl bg-[#09090f] p-4 space-y-3">

          <div className="flex justify-between text-sm">
            <span className="text-zinc-400">
              Tickets
            </span>
            <span>{booking.tickets}</span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-zinc-400">
              Booking amount
            </span>

            <span>
              {formatPrice(booking.total_price)}
            </span>
          </div>

        </div>

        <p className="text-xs text-red-400">
          This action cannot be undone.
        </p>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400"
          >
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">

          <button
            type="button"
            autoFocus
            disabled={loading}
            onClick={onClose}
            className="rounded-xl border border-white/10 px-4 py-3 text-sm hover:bg-white/5 disabled:opacity-40"
          >
            Keep booking
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold hover:bg-red-500 disabled:opacity-50"
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
                Cancelling...
              </>
            ) : (
              "Yes, cancel"
            )}
          </button>

        </div>

      </div>

    </dialog>
  );
}