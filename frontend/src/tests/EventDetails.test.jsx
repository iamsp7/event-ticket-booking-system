import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

import EventDetails from "../pages/EventDetails";
import * as eventApi from "../api/eventApi";
import * as bookingApi from "../api/bookingApi";
import { useAuth } from "../context/AuthContext";

vi.mock("../api/eventApi");
vi.mock("../api/bookingApi");
vi.mock("../context/AuthContext");

describe("EventDetails", () => {
  const mockEvent = {
    id: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    event_code: "EVT001",
    name: "Music Festival",
    category: "Music",
    venue: "Pune",
    event_datetime: "2099-12-25T18:00:00+05:30",
    seats_available: 10,
    ticket_price: "499.00",
  };

  beforeEach(() => {
    vi.resetAllMocks();

    eventApi.getEvents.mockResolvedValue([mockEvent]);

    useAuth.mockReturnValue({
      user: { id: "user-123", role: "USER" },
      isAdmin: false,
      isAuthenticated: true,
    });
  });

  const renderDetails = () =>
    render(
      <MemoryRouter
        initialEntries={[`/events/${mockEvent.id}`]}
      >
        <Routes>
          <Route
            path="/events/:id"
            element={<EventDetails />}
          />

          <Route
            path="/events"
            element={<h1>Events Dashboard</h1>}
          />

          <Route
            path="/my-bookings"
            element={<h1>My Bookings Page</h1>}
          />
        </Routes>
      </MemoryRouter>
    );

  it("should display event details", async () => {
    renderDetails();

    expect(
      await screen.findByText("Music Festival")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Pune")
    ).toBeInTheDocument();
  });

  it("should display loading state", () => {
    eventApi.getEvents.mockReturnValue(
      new Promise(() => {})
    );

    renderDetails();

    expect(
      screen.getByRole("status")
    ).toBeInTheDocument();
  });

  it("should display event not found", async () => {
    eventApi.getEvents.mockResolvedValue([]);

    renderDetails();

    expect(
      await screen.findByText("Event not found")
    ).toBeInTheDocument();
  });

  it("should handle event loading errors", async () => {
    eventApi.getEvents.mockRejectedValue(
      new Error("Network error")
    );

    renderDetails();

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Unable to load event");
  });

  it("should book tickets and redirect to My Bookings", async () => {
    bookingApi.bookEvent.mockResolvedValue({
      id: "booking-123",
      event_id: mockEvent.id,
      tickets: 1,
      total_price: "499.00",
      status: "CONFIRMED",
    });

    renderDetails();

    const user = userEvent.setup();

    await user.click(
      await screen.findByRole("button", {
        name: /confirm booking/i,
      })
    );

    expect(bookingApi.bookEvent)
      .toHaveBeenCalledWith(mockEvent.id, {
        tickets: 1,
      });

    expect(
      await screen.findByText("My Bookings Page")
    ).toBeInTheDocument();
  });

  it("should display booking errors", async () => {
    bookingApi.bookEvent.mockRejectedValue({
      response: {
        data: {
          detail: "Not enough available seats",
        },
      },
    });

    renderDetails();

    const user = userEvent.setup();

    await user.click(
      await screen.findByRole("button", {
        name: /confirm booking/i,
      })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Not enough available seats");
  });

  it("should hide booking form for admins", async () => {
    useAuth.mockReturnValue({
      user: { id: "admin-123", role: "ADMIN" },
      isAdmin: true,
      isAuthenticated: true,
    });

    renderDetails();

    await screen.findByText("Music Festival");

    expect(
      screen.queryByRole("button", {
        name: /confirm booking/i,
      })
    ).not.toBeInTheDocument();
  });

  it("should navigate back to events", async () => {
    renderDetails();

    const user = userEvent.setup();

    await screen.findByText("Music Festival");

    await user.click(
      screen.getByRole("link", {
        name: /back to events/i,
      })
    );

    expect(
      await screen.findByText("Events Dashboard")
    ).toBeInTheDocument();
  });
});