import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect } from "vitest";

import EventCard from "../components/EventCard";

describe("EventCard", () => {
  const mockEvent = {
    id: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    event_code: "EVT001",
    name: "Music Festival",
    category: "Music",
    venue: "Pune",
    event_datetime: "2026-12-25T18:00:00+05:30",
    seats_available: 100,
    ticket_price: "499.00",
  };

  const renderCard = (event = mockEvent) =>
    render(
      <MemoryRouter>
        <EventCard event={event} />
      </MemoryRouter>
    );

  it("should display event name", () => {
    renderCard();

    expect(screen.getByText("Music Festival"))
      .toBeInTheDocument();
  });

  it("should display event category", () => {
    renderCard();

    expect(screen.getByText("Music"))
      .toBeInTheDocument();
  });

  it("should display event venue", () => {
    renderCard();

    expect(screen.getByText("Pune"))
      .toBeInTheDocument();
  });

  it("should format the ticket price", () => {
    renderCard();

    expect(screen.getByText("₹499"))
      .toBeInTheDocument();
  });

  it("should display available seats", () => {
    renderCard();

    expect(screen.getByText("100 seats available"))
      .toBeInTheDocument();
  });

  it("should display sold out for unavailable events", () => {
    renderCard({
      ...mockEvent,
      seats_available: 0,
    });

    expect(screen.getByText("Sold out"))
      .toBeInTheDocument();
  });

  it("should link to event details using event UUID", () => {
    renderCard();

    expect(
      screen.getByRole("link", { name: /view event/i })
    ).toHaveAttribute(
      "href",
      `/events/${mockEvent.id}`
    );
  });

  it("should display the event date", () => {
    renderCard();

    expect(screen.getByText(/25 Dec 2026/))
      .toBeInTheDocument();
  });
});