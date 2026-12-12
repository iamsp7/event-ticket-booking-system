import { useEffect, useRef, useState } from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  Users,
  Ticket,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import toast from "react-hot-toast";

import { getEvents } from "../api/eventApi";
import { bookEvent } from "../api/bookingApi";
import { useAuth } from "../context/AuthContext";

import BookingForm from "../components/BookingForm";
import LoadingSpinner from "../components/LoadingSpinner";

import { getErrorMessage } from "../utils/errorHandler";

import {
  formatDate,
  formatTime,
  formatPrice,
} from "../utils/formatters";

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  const [error, setError] = useState("");
  const [bookingError, setBookingError] = useState("");

  const bookingInProgress = useRef(false);

  useEffect(() => {
    let active = true;

    const loadEvent = async () => {
      setLoading(true);
      setError("");
      setBookingError("");
      setEvent(null);

      try {
        const events = await getEvents();

        const selectedEvent = events.find(
          (item) => item.id === id
        );

        if (active) {
          setEvent(selectedEvent || null);
        }

      } catch (err) {
        if (active) {
          setError(
            getErrorMessage(err, "Unable to load event")
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadEvent();

    return () => {
      active = false;
    };
  }, [id]);

  const handleBooking = async (quantity) => {
    if (bookingInProgress.current || !event || isAdmin) {
      return;
    }

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > event.seats_available
    ) {
      setBookingError("Invalid ticket quantity");
      return;
    }

    if (
      new Date(event.event_datetime).getTime() <= Date.now()
    ) {
      setBookingError("This event has already started");
      return;
    }

    bookingInProgress.current = true;
    setBooking(true);
    setBookingError("");

    try {
      await bookEvent(event.id, {
        tickets: quantity,
      });

      toast.success("Tickets booked successfully!");

      navigate("/my-bookings", {
        replace: true,
      });

    } catch (err) {
      setBookingError(
        getErrorMessage(err, "Unable to book tickets")
      );

      // Refresh seat availability after a conflict.
      if (err?.response?.status === 409) {
        try {
          const events = await getEvents();

          const updatedEvent = events.find(
            (item) => item.id === id
          );

          setEvent(updatedEvent || null);
        } catch {
          // Preserve the original booking error.
        }
      }

    } finally {
      bookingInProgress.current = false;
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <LoadingSpinner message="Loading event details..." />
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-96 flex flex-col items-center justify-center gap-5">

        <AlertCircle
          size={48}
          className="text-violet-400"
        />

        <h1
          role={error ? "alert" : undefined}
          className="text-2xl font-bold"
        >
          {error || "Event not found"}
        </h1>

        <Link
          to="/events"
          className="rounded-xl bg-violet-600 px-6 py-3 hover:bg-violet-500"
        >
          Back to events
        </Link>

      </div>
    );
  }

  return (
    <div className="space-y-8">

      <Link
        to="/events"
        className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition"
      >
        <ArrowLeft size={18} />
        Back to events
      </Link>

      {/* Event Banner */}

      <section className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-linear-to-br from-violet-950 via-[#211438] to-[#10101b] p-8 sm:p-12 min-h-64 flex flex-col justify-end">

        <Ticket
          size={240}
          strokeWidth={0.6}
          className="absolute -right-8 -top-8 rotate-12 text-violet-400/10"
        />

        <div className="relative">

          <div className="flex flex-wrap items-center gap-3 mb-5">

            <span className="rounded-full bg-violet-500/20 px-4 py-2 text-sm text-violet-300">
              {event.category}
            </span>

            <span className="text-sm text-zinc-500">
              {event.event_code}
            </span>

          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
            {event.name}
          </h1>

        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Event Information */}

        <section className="lg:col-span-2 space-y-6">

          <h2 className="text-2xl font-bold">
            Event information
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">

            {[
              {
                icon: CalendarDays,
                label: "Date",
                value: formatDate(event.event_datetime),
              },
              {
                icon: Clock,
                label: "Time",
                value: formatTime(event.event_datetime),
              },
              {
                icon: MapPin,
                label: "Venue",
                value: event.venue,
              },
              {
                icon: Users,
                label: "Available seats",
                value: event.seats_available,
              },
            ].map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#14141e] p-5"
              >

                <div className="rounded-xl bg-violet-500/10 p-3">
                  <Icon
                    size={24}
                    className="text-violet-400"
                  />
                </div>

                <div>
                  <p className="text-sm text-zinc-500">
                    {label}
                  </p>

                  <p className="font-semibold mt-1">
                    {value}
                  </p>
                </div>

              </div>
            ))}

          </div>

          <div className="rounded-2xl border border-white/10 bg-[#14141e] p-6">

            <h3 className="text-lg font-semibold mb-3">
              Ticket information
            </h3>

            <p className="text-sm text-zinc-400 leading-relaxed">
              Tickets are available for{" "}
              {formatPrice(event.ticket_price)} per person.
              Bookings are subject to seat availability.
              You can manage your reservations from
              the My Bookings page.
            </p>

          </div>

        </section>

        {/* Booking Section */}

        <aside className="space-y-4">

          {bookingError && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
            >
              <AlertCircle
                size={18}
                className="shrink-0"
              />

              {bookingError}
            </div>
          )}

          {isAdmin ? (

            <div className="rounded-2xl border border-violet-500/20 bg-violet-500/5 p-6 space-y-4">

              <ShieldCheck
                size={32}
                className="text-violet-400"
              />

              <h3 className="text-lg font-semibold">
                Administrator view
              </h3>

              <p className="text-sm text-zinc-400">
                Manage this event from your admin dashboard.
              </p>

              <Link
                to="/admin"
                className="block text-center rounded-xl bg-violet-600 px-4 py-3"
              >
                Admin Dashboard
              </Link>

            </div>

          ) : (

            <BookingForm
              key={`${event.id}-${event.seats_available}`}
              event={event}
              onBook={handleBooking}
              loading={booking}
            />

          )}

        </aside>

      </div>
    </div>
  );
}