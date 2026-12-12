import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";

import EventTable from "../components/EventTable";

describe("EventTable", () => {
  const mockEvent = {
    id: "event-123",
    event_code: "EVT001",
    name: "Music Festival",
    category: "Music",
    venue: "Pune",
    event_datetime: "2099-12-25T18:00:00+05:30",
    ticket_price: "499.00",
    seats_available: 100,
  };

  const renderTable = (props = {}) =>
    render(
      <EventTable
        events={[mockEvent]}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onAddSeats={vi.fn()}
        {...props}
      />
    );

  it("should display event name and code", () => {
    renderTable();

    expect(screen.getByText("Music Festival"))
      .toBeInTheDocument();

    expect(screen.getByText("EVT001"))
      .toBeInTheDocument();
  });

  it("should display venue and category", () => {
    renderTable();

    expect(screen.getByText("Pune"))
      .toBeInTheDocument();

    expect(screen.getByText("Music"))
      .toBeInTheDocument();
  });

  it("should display ticket price", () => {
    renderTable();

    expect(screen.getByText("₹499"))
      .toBeInTheDocument();
  });

  it("should display available seats", () => {
    renderTable();

    expect(screen.getByText("100"))
      .toBeInTheDocument();
  });

  it("should trigger edit action", async () => {
    const onEdit = vi.fn();

    renderTable({ onEdit });

    await userEvent.setup().click(
      screen.getByRole("button", {
        name: /edit music festival/i,
      })
    );

    expect(onEdit).toHaveBeenCalledWith(mockEvent);
  });

  it("should trigger delete action", async () => {
    const onDelete = vi.fn();

    renderTable({ onDelete });

    await userEvent.setup().click(
      screen.getByRole("button", {
        name: /delete music festival/i,
      })
    );

    expect(onDelete).toHaveBeenCalledWith(mockEvent);
  });

  it("should trigger add seats action", async () => {
    const onAddSeats = vi.fn();

    renderTable({ onAddSeats });

    await userEvent.setup().click(
      screen.getByRole("button", {
        name: /add seats to music festival/i,
      })
    );

    expect(onAddSeats).toHaveBeenCalledWith(mockEvent);
  });

  it("should display empty state", () => {
    renderTable({ events: [] });

    expect(screen.getByText("No events found"))
      .toBeInTheDocument();
  });
});