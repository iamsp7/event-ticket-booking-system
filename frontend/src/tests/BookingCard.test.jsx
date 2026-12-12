import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";

import BookingCard from "../components/BookingCard";

describe("BookingCard", () => {
  const mockBooking = {
    id: "booking-123",
    user_id: "user-123",
    event_id: "event-123",
    tickets: 2,
    total_price: "998.00",
    booked_at: "2026-12-12T05:41:25.496Z",
    status: "CONFIRMED",
  };

  const mockEvent = {
    id: "event-123",
    name: "Music Festival",
    category: "Music",
    venue: "Pune",
    event_datetime: "2099-12-25T18:00:00+05:30",
    ticket_price: "499.00",
    seats_available: 100,
  };

  const renderCard = (
    bookingOverrides = {},
    event = mockEvent,
    props = {}
  ) =>
    render(
      <BookingCard
        booking={{ ...mockBooking, ...bookingOverrides }}
        event={event}
        onCancel={vi.fn()}
        {...props}
      />
    );

  it("should display event name", () => {
    renderCard();

    expect(screen.getByText("Music Festival"))
      .toBeInTheDocument();
  });

  it("should display event venue", () => {
    renderCard();

    expect(screen.getByText("Pune"))
      .toBeInTheDocument();
  });

  it("should display ticket quantity", () => {
    renderCard();

    expect(screen.getByTestId("booking-tickets"))
      .toHaveTextContent("2");
  });

  it("should display total booking price", () => {
    renderCard();

    expect(screen.getByText("₹998"))
      .toBeInTheDocument();
  });

  it("should display confirmed status", () => {
    renderCard();

    expect(screen.getByText("CONFIRMED"))
      .toBeInTheDocument();
  });

  it("should display cancelled status", () => {
    renderCard({ status: "CANCELLED" });

    expect(screen.getByText("CANCELLED"))
      .toBeInTheDocument();
  });

  it("should allow cancellation of upcoming bookings", async () => {
    const mockCancel = vi.fn();

    renderCard({}, mockEvent, {
      onCancel: mockCancel,
    });

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", {
        name: /cancel booking/i,
      })
    );

    expect(mockCancel)
      .toHaveBeenCalledWith(mockBooking);
  });

  it("should hide cancellation for cancelled bookings", () => {
    renderCard({ status: "CANCELLED" });

    expect(
      screen.queryByRole("button", {
        name: /cancel booking/i,
      })
    ).not.toBeInTheDocument();
  });

  it("should prevent cancellation after event starts", () => {
    renderCard({}, {
      ...mockEvent,
      event_datetime: "2020-01-01T10:00:00+05:30",
    });

    expect(
      screen.queryByRole("button", {
        name: /cancel booking/i,
      })
    ).not.toBeInTheDocument();
  });

  it("should handle unavailable event information", () => {
    renderCard({}, null);

    expect(screen.getByText("Event unavailable"))
      .toBeInTheDocument();

    expect(screen.getByText("₹998"))
      .toBeInTheDocument();
  });
});