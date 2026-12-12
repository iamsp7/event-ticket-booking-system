import {
  Pencil,
  Trash2,
  PlusCircle,
  CalendarDays,
} from "lucide-react";

import {
  formatDate,
  formatTime,
  formatPrice,
} from "../utils/formatters";

export default function EventTable({
  events,
  onEdit,
  onDelete,
  onAddSeats,
}) {
  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">

        <CalendarDays
          size={44}
          className="text-violet-400"
        />

        <h3 className="text-lg font-semibold">
          No events found
        </h3>

        <p className="text-sm text-zinc-500">
          Create an event or change your search.
        </p>

      </div>
    );
  }

  return (
    <div className="overflow-x-auto">

      <table className="w-full text-left whitespace-nowrap">

        <thead className="border-b border-white/10 text-sm text-zinc-500">

          <tr>
            <th className="px-5 py-4">Event</th>
            <th className="px-5 py-4">Category</th>
            <th className="px-5 py-4">Venue</th>
            <th className="px-5 py-4">Date & Time</th>
            <th className="px-5 py-4">Price</th>
            <th className="px-5 py-4">Seats</th>
            <th className="px-5 py-4">Actions</th>
          </tr>

        </thead>

        <tbody className="divide-y divide-white/5">

          {events.map((event) => (
            <tr
              key={event.id}
              className="hover:bg-white/[0.02] transition"
            >

              <td className="px-5 py-5">

                <p className="font-semibold">
                  {event.name}
                </p>

                <p className="text-xs text-zinc-500 mt-1">
                  {event.event_code}
                </p>

              </td>

              <td className="px-5 py-5">

                <span className="rounded-full bg-violet-500/10 text-violet-400 px-3 py-1 text-xs">
                  {event.category}
                </span>

              </td>

              <td className="px-5 py-5 text-sm text-zinc-400">
                {event.venue}
              </td>

              <td className="px-5 py-5">

                <p className="text-sm">
                  {formatDate(event.event_datetime)}
                </p>

                <p className="text-xs text-zinc-500 mt-1">
                  {formatTime(event.event_datetime)}
                </p>

              </td>

              <td className="px-5 py-5 font-medium">
                {formatPrice(event.ticket_price)}
              </td>

              <td className="px-5 py-5">

                <span
                  className={`font-semibold ${
                    event.seats_available === 0
                      ? "text-red-400"
                      : "text-emerald-400"
                  }`}
                >
                  {event.seats_available}
                </span>

              </td>

              <td className="px-5 py-5">

                <div className="flex items-center gap-2">

                  <button
                    type="button"
                    aria-label={`Edit ${event.name}`}
                    title="Edit event"
                    onClick={() => onEdit(event)}
                    className="rounded-lg bg-violet-500/10 p-2.5 text-violet-400 hover:bg-violet-500/20 transition"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    aria-label={`Add seats to ${event.name}`}
                    title="Add seats"
                    onClick={() => onAddSeats(event)}
                    className="rounded-lg bg-emerald-500/10 p-2.5 text-emerald-400 hover:bg-emerald-500/20 transition"
                  >
                    <PlusCircle size={17} />
                  </button>

                  <button
                    type="button"
                    aria-label={`Delete ${event.name}`}
                    title="Delete event"
                    onClick={() => onDelete(event)}
                    className="rounded-lg bg-red-500/10 p-2.5 text-red-400 hover:bg-red-500/20 transition"
                  >
                    <Trash2 size={17} />
                  </button>

                </div>

              </td>

            </tr>
          ))}

        </tbody>

      </table>

    </div>
  );
}