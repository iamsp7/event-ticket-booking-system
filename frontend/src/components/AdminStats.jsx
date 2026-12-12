import {
  CalendarDays,
  CalendarCheck,
  Armchair,
  TicketX,
} from "lucide-react";

export default function AdminStats({ events = [] }) {
  const now = Date.now();

  const upcomingEvents = events.filter(
    (event) =>
      new Date(event.event_datetime).getTime() > now
  );

  const availableSeats = upcomingEvents.reduce(
    (total, event) => total + event.seats_available,
    0
  );

  const soldOutEvents = upcomingEvents.filter(
    (event) => event.seats_available === 0
  ).length;

  const statistics = [
    {
      label: "Total events",
      value: events.length,
      icon: CalendarDays,
      color: "text-violet-400",
      background: "bg-violet-500/10",
      testId: "total-events",
    },
    {
      label: "Upcoming events",
      value: upcomingEvents.length,
      icon: CalendarCheck,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
      testId: "upcoming-events",
    },
    {
      label: "Available seats",
      value: availableSeats,
      icon: Armchair,
      color: "text-blue-400",
      background: "bg-blue-500/10",
      testId: "available-seats",
    },
    {
      label: "Sold-out events",
      value: soldOutEvents,
      icon: TicketX,
      color: "text-amber-400",
      background: "bg-amber-500/10",
      testId: "sold-out-events",
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {statistics.map(
        ({
          label,
          value,
          icon: Icon,
          color,
          background,
          testId,
        }) => (
          <div
            key={label}
            className="rounded-2xl border border-white/10 bg-[#14141e] p-5"
          >
            <div className="flex items-center justify-between gap-3">

              <div>
                <p className="text-sm text-zinc-400">
                  {label}
                </p>

                <p
                  data-testid={testId}
                  className="text-3xl font-bold mt-2"
                >
                  {value.toLocaleString("en-IN")}
                </p>
              </div>

              <div
                className={`rounded-xl p-3 ${background}`}
              >
                <Icon size={25} className={color} />
              </div>

            </div>
          </div>
        )
      )}
    </section>
  );
}