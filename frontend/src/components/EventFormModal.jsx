import { useEffect, useRef, useState } from "react";
import { X, LoaderCircle } from "lucide-react";

const emptyForm = {
  event_code: "",
  name: "",
  venue: "",
  category: "",
  event_datetime: "",
  ticket_price: "",
  seats_available: "",
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-sm outline-none focus:border-violet-500";

// Convert API datetime into IST for the form.
function toISTInput(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Date(date.getTime() + 330 * 60 * 1000)
    .toISOString()
    .slice(0, 16);
}

export default function EventFormModal({
  open,
  event,
  loading = false,
  error,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(emptyForm);
  const [validationError, setValidationError] = useState("");

  const dialogRef = useRef(null);

  const isEditing = Boolean(event);

  useEffect(() => {
    if (!open) return;

    setValidationError("");

    setForm(
      event
        ? {
            event_code: event.event_code,
            name: event.name,
            venue: event.venue,
            category: event.category,
            event_datetime: toISTInput(event.event_datetime),
            ticket_price: String(event.ticket_price),
            seats_available: String(event.seats_available),
          }
        : { ...emptyForm }
    );
  }, [open, event]);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!open || !dialog) return;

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
  }, [open]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setValidationError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (loading) return;

    setValidationError("");

    const requiredFields = [
      "event_code",
      "name",
      "venue",
      "category",
      "event_datetime",
      "ticket_price",
      "seats_available",
    ];

    if (
      requiredFields.some(
        (field) => !String(form[field]).trim()
      )
    ) {
      setValidationError("All fields are required");
      return;
    }

    const price = form.ticket_price.trim();

    const seats = Number(form.seats_available);

    if (!/^\d{1,10}(\.\d{1,2})?$/.test(price)) {
      setValidationError(
        "Ticket price must be non-negative with a maximum of 2 decimal places"
      );
      return;
    }

    if (
      !Number.isInteger(seats) ||
      seats < 0 ||
      seats > 2147483647
    ) {
      setValidationError(
        "Available seats must be a valid non-negative integer"
      );
      return;
    }

    // The datetime entered by the admin is interpreted as IST.
    const eventDate = new Date(
      `${form.event_datetime}+05:30`
    );

    if (Number.isNaN(eventDate.getTime())) {
      setValidationError("Enter a valid event date");
      return;
    }

    onSubmit({
      event_code: form.event_code.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category.trim(),
      event_datetime: eventDate.toISOString(),
      ticket_price: price,
      seats_available: seats,
    });
  };

  if (!open) return null;

  const fields = [
    {
      name: "event_code",
      label: "Event code",
      placeholder: "EVT001",
      type: "text",
    },
    {
      name: "name",
      label: "Event name",
      placeholder: "Music Festival",
      type: "text",
    },
    {
      name: "venue",
      label: "Venue",
      placeholder: "Pune",
      type: "text",
    },
    {
      name: "category",
      label: "Category",
      placeholder: "Music",
      type: "text",
    },
    {
      name: "event_datetime",
      label: "Event date and time (IST)",
      type: "datetime-local",
    },
    {
      name: "ticket_price",
      label: "Ticket price",
      placeholder: "499.00",
      type: "number",
      min: 0,
      step: "0.01",
    },
    {
      name: "seats_available",
      label: "Available seats",
      placeholder: "100",
      type: "number",
      min: 0,
      step: "1",
    },
  ];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="event-form-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!loading) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-3xl border border-white/10 bg-[#14141e] p-6 text-white backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between">

        <h2
          id="event-form-title"
          className="text-2xl font-bold"
        >
          {isEditing ? "Edit Event" : "Create Event"}
        </h2>

        <button
          type="button"
          aria-label="Close"
          disabled={loading}
          onClick={onClose}
          className="rounded-lg p-2 text-zinc-400 hover:bg-white/5"
        >
          <X size={22} />
        </button>

      </div>

      <p className="text-sm text-zinc-400 mt-2">
        {isEditing
          ? "Update your existing event details."
          : "Enter the details for your new event."}
      </p>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-6 space-y-5"
      >

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {fields.map((field) => (
            <div
              key={field.name}
              className={
                ["name", "event_datetime"].includes(field.name)
                  ? "sm:col-span-2"
                  : ""
              }
            >
              <label
                htmlFor={field.name}
                className="block text-sm text-zinc-300 mb-2"
              >
                {field.label}
              </label>

              <input
                id={field.name}
                name={field.name}
                type={field.type}
                placeholder={field.placeholder}
                min={field.min}
                step={field.step}
                value={form[field.name]}
                onChange={handleChange}
                disabled={loading}
                required
                className={inputClass}
              />
            </div>
          ))}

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
            className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold hover:bg-violet-500 disabled:opacity-50"
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
                Saving...
              </>
            ) : isEditing ? (
              "Save Changes"
            ) : (
              "Create Event"
            )}
          </button>

        </div>

      </form>

    </dialog>
  );
}