import { useEffect, useRef } from "react";
import { Trash2, LoaderCircle } from "lucide-react";

export default function DeleteEventModal({
  event,
  loading = false,
  error,
  onClose,
  onConfirm,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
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

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-event-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!loading) onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-white/10 bg-[#14141e] p-6 text-white backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >

      <div className="space-y-5">

        <div className="w-fit rounded-2xl bg-red-500/10 p-4">
          <Trash2
            size={30}
            className="text-red-400"
          />
        </div>

        <div>

          <h2
            id="delete-event-title"
            className="text-2xl font-bold"
          >
            Delete Event?
          </h2>

          <p className="text-sm text-zinc-400 mt-3">
            Are you sure you want to delete the
            following event?
          </p>

        </div>

        <div className="rounded-xl bg-[#09090f] p-4">

          <p className="font-semibold">
            {event.name}
          </p>

          <p className="text-sm text-zinc-500 mt-1">
            {event.event_code}
          </p>

        </div>

        <p className="text-sm text-red-400">
          This action cannot be undone.
        </p>

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-500/10 p-3 text-sm text-red-400"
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
            className="rounded-xl border border-white/10 px-4 py-3 text-sm hover:bg-white/5 disabled:opacity-50"
          >
            Cancel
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
                  size={18}
                  className="animate-spin"
                />
                Deleting...
              </>
            ) : (
              "Delete Event"
            )}
          </button>

        </div>

      </div>

    </dialog>
  );
}