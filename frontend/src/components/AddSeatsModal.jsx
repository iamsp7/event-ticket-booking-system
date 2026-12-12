import { useEffect, useRef, useState } from "react";
import { Armchair, LoaderCircle } from "lucide-react";

export default function AddSeatsModal({
  event,
  loading = false,
  error,
  onClose,
  onSubmit,
}) {
  const [seats, setSeats] = useState("");
  const [validationError, setValidationError] = useState("");

  const dialogRef = useRef(null);

  useEffect(() => {
    setSeats("");
    setValidationError("");

    const dialog = dialogRef.current;

    if (!event || !dialog) return;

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
  }, [event]);

  if (!event) return null;

  const quantity = Number(seats);

  const validQuantity =
    Number.isInteger(quantity) &&
    quantity > 0 &&
    quantity <= 2147483647;

  const updatedSeats =
    event.seats_available +
    (validQuantity ? quantity : 0);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (loading) return;

    setValidationError("");

    if (!validQuantity) {
      setValidationError(
        "Enter a valid positive integer for seats"
      );
      return;
    }

    if (updatedSeats > 2147483647) {
      setValidationError("Seat limit exceeded");
      return;
    }

    onSubmit(quantity);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="add-seats-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!loading) onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-white/10 bg-[#14141e] p-6 text-white backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >

      <div className="space-y-5">

        <div className="w-fit rounded-2xl bg-emerald-500/10 p-4">
          <Armchair
            size={30}
            className="text-emerald-400"
          />
        </div>

        <div>
          <h2
            id="add-seats-title"
            className="text-2xl font-bold"
          >
            Add Seats
          </h2>

          <p className="text-zinc-400 mt-2">
            {event.name}
          </p>
        </div>

        <div className="rounded-xl bg-[#09090f] p-4 space-y-4">

          <div className="flex justify-between text-sm">

            <span className="text-zinc-400">
              Current available seats
            </span>

            <span data-testid="current-seats">
              {event.seats_available}
            </span>

          </div>

          <div className="border-t border-white/10" />

          <div className="flex justify-between text-sm">

            <span className="text-zinc-400">
              Updated availability
            </span>

            <span
              data-testid="updated-seats"
              className="font-semibold text-emerald-400"
            >
              {updatedSeats}
            </span>

          </div>

        </div>

        <form
          noValidate
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div>

            <label
              htmlFor="seats-to-add"
              className="block text-sm mb-2"
            >
              Seats to add
            </label>

            <input
              id="seats-to-add"
              type="number"
              min="1"
              max="2147483647"
              step="1"
              value={seats}
              disabled={loading}
              placeholder="Enter number of seats"
              onChange={(e) => {
                setSeats(e.target.value);
                setValidationError("");
              }}
              className="w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 outline-none focus:border-emerald-500"
            />

          </div>

          {(validationError || error) && (
            <p
              role="alert"
              className="rounded-xl bg-red-500/10 p-3 text-sm text-red-400"
            >
              {validationError || error}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3">

            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              className="rounded-xl border border-white/10 px-4 py-3 text-sm hover:bg-white/5 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold hover:bg-emerald-500 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                  Adding...
                </>
              ) : (
                "Add Seats"
              )}
            </button>

          </div>

        </form>

      </div>

    </dialog>
  );
}