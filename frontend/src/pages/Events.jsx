import { useEffect, useRef, useState } from "react";

import {
  CalendarDays,
  AlertCircle,
  RefreshCw,
  SearchX,
  Sparkles,
} from "lucide-react";

import {
  getEvents,
  searchEvents,
} from "../api/eventApi";

import EventCard from "../components/EventCard";
import EventFilters, {
  initialFilters,
} from "../components/EventFilters";

import LoadingSpinner from "../components/LoadingSpinner";
import { getErrorMessage } from "../utils/errorHandler";

export default function Events() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState({
    ...initialFilters,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterError, setFilterError] = useState("");

  const requestId = useRef(0);
  const lastParams = useRef({});

  const loadEvents = async (params = {}) => {
    const currentRequest = ++requestId.current;

    lastParams.current = params;

    setLoading(true);
    setError("");

    try {
      const data = Object.keys(params).length
        ? await searchEvents(params)
        : await getEvents();

      if (currentRequest === requestId.current) {
        setEvents(data);
      }

    } catch (err) {
      if (currentRequest === requestId.current) {
        setError(
          getErrorMessage(err, "Unable to load events")
        );
      }
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    loadEvents();

    return () => {
      requestId.current++;
    };
  }, []);

  const handleSearch = () => {
    setFilterError("");

    if (
      filters.min_price !== "" &&
      filters.max_price !== "" &&
      Number(filters.min_price) > Number(filters.max_price)
    ) {
      setFilterError(
        "Minimum price cannot exceed maximum price"
      );
      return;
    }

    if (
      filters.start_date &&
      filters.end_date &&
      filters.start_date > filters.end_date
    ) {
      setFilterError(
        "Start date cannot be after end date"
      );
      return;
    }

    const params = Object.fromEntries(
      Object.entries(filters)
        .map(([key, value]) => [key, value.trim()])
        .filter(([, value]) => value !== "")
    );

    loadEvents(params);
  };

  const handleReset = () => {
    setFilters({ ...initialFilters });
    setFilterError("");
    loadEvents();
  };

  return (
    <div className="space-y-8">

      {/* Hero Section */}

      <section className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-linear-to-br from-[#211438] via-[#171326] to-[#10101b] p-8 sm:p-12">

        <div className="absolute right-0 top-0 h-72 w-72 rounded-full bg-violet-600/20 blur-[100px]" />

        <div className="relative max-w-2xl">

          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-2 text-xs font-medium text-violet-300">
            <Sparkles size={15} />
            MAKE EVERY MOMENT COUNT
          </div>

          <h1 className="mt-6 text-4xl sm:text-5xl font-bold leading-tight tracking-tight">
            Your next experience
            <span className="block text-violet-400">
              starts here.
            </span>
          </h1>

          <p className="mt-4 max-w-lg text-zinc-400 leading-relaxed">
            Discover exciting events, find your perfect
            experience and book your tickets in seconds.
          </p>

        </div>

      </section>

      {/* Search and Filters */}

      <section className="space-y-5">

        <div className="flex items-center justify-between">

          <div>
            <h2 className="text-2xl font-bold">
              Explore Events
            </h2>

            <p className="mt-1 text-sm text-zinc-500">
              Find something worth showing up for.
            </p>
          </div>

          {!loading && !error && (
            <span className="flex items-center gap-2 text-sm text-zinc-400">
              <CalendarDays size={17} />
              {events.length} events
            </span>
          )}

        </div>

        <EventFilters
          filters={filters}
          onChange={setFilters}
          onSearch={handleSearch}
          onReset={handleReset}
        />

        {filterError && (
          <p role="alert" className="text-sm text-red-400">
            {filterError}
          </p>
        )}

      </section>

      {/* Loading State */}

      {loading ? (
        <LoadingSpinner message="Fetching events..." />

      ) : error ? (

        /* Error State */

        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-red-500/20 bg-red-500/5 py-16"
        >
          <AlertCircle
            size={40}
            className="text-red-400"
          />

          <h3 className="text-lg font-semibold">
            {error}
          </h3>

          <button
            onClick={() => loadEvents(lastParams.current)}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm hover:bg-violet-500"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>

      ) : events.length === 0 ? (

        /* Empty State */

        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-white/10 py-20">

          <div className="rounded-2xl bg-violet-500/10 p-5">
            <SearchX
              size={40}
              className="text-violet-400"
            />
          </div>

          <h3 className="text-xl font-semibold">
            No events found
          </h3>

          <p className="text-sm text-zinc-500 text-center px-4">
            Try changing your search filters or check
            back later for new events.
          </p>

          <button
            onClick={handleReset}
            className="rounded-xl border border-white/10 px-5 py-3 text-sm hover:bg-white/5"
          >
            Clear filters
          </button>

        </div>

      ) : (

        /* Event Cards */

        <section
          aria-label="Event results"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {events.map((event) => (
            <EventCard
              key={event.event_code}
              event={event}
            />
          ))}
        </section>

      )}

    </div>
  );
}