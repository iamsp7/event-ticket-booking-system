import { useEffect, useRef, useState } from "react";

import {
  Plus,
  Search,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  addSeats,
} from "../api/eventApi";

import AdminStats from "../components/AdminStats";
import EventTable from "../components/EventTable";
import EventFormModal from "../components/EventFormModal";
import DeleteEventModal from "../components/DeleteEventModal";
import AddSeatsModal from "../components/AddSeatsModal";
import LoadingSpinner from "../components/LoadingSpinner";

import { getErrorMessage } from "../utils/errorHandler";

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // Modal state

  const [modal, setModal] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  const actionInProgress = useRef(false);

  // Load events

  const loadEvents = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getEvents();
      setEvents(data);
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to load events")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  // Open and close modals

  const openModal = (type, event = null) => {
    setSelectedEvent(event);
    setActionError("");
    setModal(type);
  };

  const resetModal = () => {
    setModal(null);
    setSelectedEvent(null);
    setActionError("");
  };

  const closeModal = () => {
    if (actionInProgress.current) return;

    resetModal();
  };

  // Shared mutation handler

  const executeAction = async (
    action,
    successMessage,
    fallbackError
  ) => {
    if (actionInProgress.current) return;

    actionInProgress.current = true;

    setActionLoading(true);
    setActionError("");

    try {
      await action();

      resetModal();

      toast.success(successMessage);

      await loadEvents();

    } catch (err) {
      setActionError(
        getErrorMessage(err, fallbackError)
      );
    } finally {
      actionInProgress.current = false;
      setActionLoading(false);
    }
  };

  // Create and update event

  const handleSaveEvent = async (eventData) => {
    const isEditing = modal === "EDIT";

    if (isEditing && !selectedEvent) return;

    await executeAction(
      () =>
        isEditing
          ? updateEvent(selectedEvent.id, eventData)
          : createEvent(eventData),

      isEditing
        ? "Event updated successfully"
        : "Event created successfully",

      isEditing
        ? "Unable to update event"
        : "Unable to create event"
    );
  };

  // Delete event

  const handleDeleteEvent = async () => {
    if (!selectedEvent) return;

    await executeAction(
      () => deleteEvent(selectedEvent.id),
      "Event deleted successfully",
      "Unable to delete event"
    );
  };

  // Add seats

  const handleAddSeats = async (seats) => {
    if (!selectedEvent) return;

    await executeAction(
      () => addSeats(selectedEvent.id, seats),
      "Seats added successfully",
      "Unable to add seats"
    );
  };

  // Search events

  const filteredEvents = events.filter((event) =>
    [
      event.name,
      event.category,
      event.venue,
      event.event_code,
    ].some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    )
  );

  if (loading) {
    return (
      <LoadingSpinner message="Loading dashboard..." />
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center py-20 gap-5"
      >

        <AlertCircle
          size={44}
          className="text-red-400"
        />

        <p className="text-red-400">
          {error}
        </p>

        <button
          onClick={loadEvents}
          className="flex items-center gap-2 bg-violet-600 rounded-xl px-5 py-3"
        >
          <RefreshCw size={18} />
          Try again
        </button>

      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl sm:text-4xl font-bold">
            Admin Dashboard
          </h1>

          <p className="text-zinc-400 mt-2">
            Manage your events and ticket availability.
          </p>

        </div>

        <button
          type="button"
          disabled={actionLoading}
          onClick={() => openModal("CREATE")}
          className="flex items-center gap-2 bg-violet-600 rounded-xl px-5 py-3 font-medium hover:bg-violet-500 transition disabled:opacity-50"
        >
          <Plus size={20} />
          Create Event
        </button>

      </div>

      {/* Statistics */}

      <AdminStats events={events} />

      {/* Event Management */}

      <section className="rounded-2xl border border-white/10 bg-[#14141e] overflow-hidden">

        <div className="flex flex-wrap items-center justify-between gap-4 p-5 border-b border-white/10">

          <div>

            <h2 className="text-xl font-semibold">
              Manage Events
            </h2>

            <p className="text-sm text-zinc-500 mt-1">
              {filteredEvents.length} events found
            </p>

          </div>

          <div className="flex items-center gap-3 bg-[#09090f] border border-white/10 rounded-xl px-4 py-3">

            <Search
              size={18}
              className="text-zinc-500"
            />

            <input
              type="search"
              aria-label="Search events"
              placeholder="Search events..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent outline-none text-sm w-full"
            />

          </div>

        </div>

        <EventTable
          events={filteredEvents}
          onEdit={(event) => openModal("EDIT", event)}
          onDelete={(event) => openModal("DELETE", event)}
          onAddSeats={(event) => openModal("ADD_SEATS", event)}
        />

      </section>

      {/* Create and Edit Modal */}

      <EventFormModal
        open={modal === "CREATE" || modal === "EDIT"}
        event={modal === "EDIT" ? selectedEvent : null}
        loading={actionLoading}
        error={actionError}
        onClose={closeModal}
        onSubmit={handleSaveEvent}
      />

      {/* Delete Modal */}

      <DeleteEventModal
        event={modal === "DELETE" ? selectedEvent : null}
        loading={actionLoading}
        error={actionError}
        onClose={closeModal}
        onConfirm={handleDeleteEvent}
      />

      {/* Add Seats Modal */}

      <AddSeatsModal
        event={modal === "ADD_SEATS" ? selectedEvent : null}
        loading={actionLoading}
        error={actionError}
        onClose={closeModal}
        onSubmit={handleAddSeats}
      />

    </div>
  );
}