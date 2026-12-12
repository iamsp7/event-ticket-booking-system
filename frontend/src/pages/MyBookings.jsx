import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  Ticket,
  CircleCheck,
  CircleX,
  AlertCircle,
  RefreshCw,
  CalendarDays,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  getMyBookings,
  cancelBooking,
} from "../api/bookingApi";

import { getEvents } from "../api/eventApi";

import BookingCard from "../components/BookingCard";
import CancelBookingModal from "../components/CancelBookingModal";
import LoadingSpinner from "../components/LoadingSpinner";

import { getErrorMessage } from "../utils/errorHandler";

const filters = [
  { label: "All bookings", value: "ALL" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Cancelled", value: "CANCELLED" },
];

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [events, setEvents] = useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [eventWarning, setEventWarning] = useState("");

  const [activeFilter, setActiveFilter] = useState("ALL");

  const [selectedBooking, setSelectedBooking] = useState(null);

  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  const cancellationInProgress = useRef(false);
  const requestId = useRef(0);

  // Fetch bookings and associated events.

  const loadBookings = useCallback(async () => {
    const currentRequest = ++requestId.current;

    setLoading(true);
    setError("");
    setEventWarning("");

    try {
      const [bookingData, eventResult] = await Promise.all([
        getMyBookings(),

        getEvents()
          .then((data) => ({ data, failed: false }))
          .catch(() => ({ data: [], failed: true })),
      ]);

      if (currentRequest !== requestId.current) return;

      const eventMap = Object.fromEntries(
        eventResult.data.map((event) => [
          event.id,
          event,
        ])
      );

      setBookings(bookingData);
      setEvents(eventMap);

      if (eventResult.failed) {
        setEventWarning(
          "Event information is temporarily unavailable. Your bookings are still displayed."
        );
      }

    } catch (err) {
      if (currentRequest === requestId.current) {
        setError(
          getErrorMessage(err, "Unable to load bookings")
        );
      }
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadBookings();

    return () => {
      requestId.current++;
    };
  }, [loadBookings]);

  // Booking statistics.

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "CONFIRMED"
  ).length;

  const cancelledCount = bookings.filter(
    (booking) => booking.status === "CANCELLED"
  ).length;

  const statistics = [
    {
      label: "Total bookings",
      value: bookings.length,
      icon: Ticket,
      color: "text-violet-400",
      background: "bg-violet-500/10",
      testId: "total-bookings",
    },
    {
      label: "Confirmed",
      value: confirmedCount,
      icon: CircleCheck,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
      testId: "confirmed-bookings",
    },
    {
      label: "Cancelled",
      value: cancelledCount,
      icon: CircleX,
      color: "text-red-400",
      background: "bg-red-500/10",
      testId: "cancelled-bookings",
    },
  ];

  // Filter and sort newest bookings first.

  const filteredBookings = bookings
    .filter(
      (booking) =>
        activeFilter === "ALL" ||
        booking.status === activeFilter
    )
    .sort(
      (a, b) =>
        new Date(b.booked_at).getTime() -
        new Date(a.booked_at).getTime()
    );

  // Open confirmation modal.

  const handleCancelClick = (booking) => {
    setCancelError("");
    setSelectedBooking(booking);
  };

  const handleCloseModal = () => {
    if (cancellationInProgress.current) return;

    setSelectedBooking(null);
    setCancelError("");
  };

  // Cancel selected booking.

  const handleConfirmCancellation = async () => {
    if (
      !selectedBooking ||
      cancellationInProgress.current
    ) {
      return;
    }

    cancellationInProgress.current = true;

    setCancelling(true);
    setCancelError("");

    try {
      const updatedBooking = await cancelBooking(
        selectedBooking.id
      );

      setBookings((previous) =>
        previous.map((booking) =>
          booking.id === updatedBooking.id
            ? updatedBooking
            : booking
        )
      );

      setSelectedBooking(null);

      toast.success("Booking cancelled successfully");

    } catch (err) {
      setCancelError(
        getErrorMessage(
          err,
          "Unable to cancel booking"
        )
      );
    } finally {
      cancellationInProgress.current = false;
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <LoadingSpinner message="Loading your bookings..." />
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="min-h-96 flex flex-col items-center justify-center gap-5"
      >
        <AlertCircle
          size={44}
          className="text-red-400"
        />

        <h2 className="text-xl font-semibold">
          {error}
        </h2>

        <button
          onClick={loadBookings}
          className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm hover:bg-violet-500"
        >
          <RefreshCw size={17} />
          Try again
        </button>

      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            My Bookings
          </h1>

          <p className="mt-2 text-zinc-400">
            Manage your tickets and upcoming experiences.
          </p>

        </div>

        <Link
          to="/events"
          className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-medium hover:bg-violet-500 transition"
        >
          <CalendarDays size={18} />
          Explore Events
        </Link>

      </div>

      {/* Statistics */}

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">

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

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-sm text-zinc-400">
                    {label}
                  </p>

                  <p
                    data-testid={testId}
                    className="text-3xl font-bold mt-2"
                  >
                    {value}
                  </p>

                </div>

                <div className={`rounded-xl p-3 ${background}`}>
                  <Icon
                    size={26}
                    className={color}
                  />
                </div>

              </div>

            </div>
          )
        )}

      </section>

      {eventWarning && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-400"
        >
          {eventWarning}
        </div>
      )}

      {/* Status Filters */}

      <div className="flex gap-2 overflow-x-auto border-b border-white/10">

        {filters.map(({ label, value }) => (
          <button
            key={value}
            type="button"
            aria-pressed={activeFilter === value}
            onClick={() => setActiveFilter(value)}
            className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition ${
              activeFilter === value
                ? "border-violet-500 text-violet-400"
                : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}

      </div>

      {/* Booking List */}

      {filteredBookings.length === 0 ? (

        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-white/10 py-20">

          <div className="rounded-2xl bg-violet-500/10 p-5">
            <Ticket
              size={44}
              className="text-violet-400"
            />
          </div>

          <h2 className="text-xl font-semibold">
            {bookings.length === 0
              ? "No bookings yet"
              : "No matching bookings"}
          </h2>

          <p className="text-sm text-zinc-500 text-center px-4">
            {bookings.length === 0
              ? "Discover events and book your first ticket."
              : "There are no bookings with this status."}
          </p>

          {bookings.length === 0 ? (
            <Link
              to="/events"
              className="rounded-xl bg-violet-600 px-5 py-3 text-sm hover:bg-violet-500"
            >
              Browse events
            </Link>
          ) : (
            <button
              onClick={() => setActiveFilter("ALL")}
              className="rounded-xl border border-white/10 px-5 py-3 text-sm hover:bg-white/5"
            >
              View all bookings
            </button>
          )}

        </div>

      ) : (

        <section
          aria-label="Booking results"
          className="space-y-4"
        >
          {filteredBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              event={events[booking.event_id] || null}
              onCancel={handleCancelClick}
            />
          ))}
        </section>

      )}

      {/* Cancellation Modal */}

      <CancelBookingModal
        booking={selectedBooking}
        eventName={
          selectedBooking
            ? events[selectedBooking.event_id]?.name
            : undefined
        }
        loading={cancelling}
        error={cancelError}
        onClose={handleCloseModal}
        onConfirm={handleConfirmCancellation}
      />

    </div>
  );
}