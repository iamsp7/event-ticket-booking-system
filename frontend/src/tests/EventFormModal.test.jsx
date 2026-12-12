    import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";

import EventFormModal from "../components/EventFormModal";

describe("EventFormModal", () => {
  const mockEvent = {
    id: "event-123",
    event_code: "EVT001",
    name: "Music Festival",
    venue: "Pune",
    category: "Music",
    event_datetime: "2099-12-25T18:00:00+05:30",
    ticket_price: "499.00",
    seats_available: 100,
  };

  const renderModal = (props = {}) =>
    render(
      <EventFormModal
        open={true}
        event={null}
        loading={false}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        {...props}
      />
    );

  it("should display create event form", () => {
    renderModal();

    expect(
      screen.getByRole("heading", {
        name: /create event/i,
      })
    ).toBeInTheDocument();
  });

  it("should display edit event form", () => {
    renderModal({ event: mockEvent });

    expect(
      screen.getByRole("heading", {
        name: /edit event/i,
      })
    ).toBeInTheDocument();
  });

  it("should populate existing event details", () => {
    renderModal({ event: mockEvent });

    expect(screen.getByLabelText("Event code"))
      .toHaveValue("EVT001");

    expect(screen.getByLabelText("Event name"))
      .toHaveValue("Music Festival");

    expect(screen.getByLabelText("Venue"))
      .toHaveValue("Pune");

    expect(screen.getByLabelText("Available seats"))
      .toHaveValue(100);
  });

  it("should reject empty required fields", async () => {
    const onSubmit = vi.fn();

    renderModal({ onSubmit });

    await userEvent.setup().click(
      screen.getByRole("button", {
        name: /create event/i,
      })
    );

    expect(await screen.findByRole("alert"))
      .toHaveTextContent(/required/i);

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("should reject negative ticket price", async () => {
    const onSubmit = vi.fn();

    renderModal({ event: mockEvent, onSubmit });

    const user = userEvent.setup();
    const price = screen.getByLabelText("Ticket price");

    await user.clear(price);
    await user.type(price, "-100");

    await user.click(
      screen.getByRole("button", {
        name: /save changes/i,
      })
    );

    expect(await screen.findByRole("alert"))
      .toHaveTextContent(/ticket price/i);

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("should reject negative seats", async () => {
    const onSubmit = vi.fn();

    renderModal({ event: mockEvent, onSubmit });

    const user = userEvent.setup();
    const seats = screen.getByLabelText("Available seats");

    await user.clear(seats);
    await user.type(seats, "-5");

    await user.click(
      screen.getByRole("button", {
        name: /save changes/i,
      })
    );

    expect(await screen.findByRole("alert"))
      .toHaveTextContent(/seats/i);

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("should submit valid event data", async () => {
    const onSubmit = vi.fn();

    renderModal({ event: mockEvent, onSubmit });

    await userEvent.setup().click(
      screen.getByRole("button", {
        name: /save changes/i,
      })
    );

    expect(onSubmit).toHaveBeenCalledWith({
      event_code: "EVT001",
      name: "Music Festival",
      venue: "Pune",
      category: "Music",
      event_datetime: "2099-12-25T12:30:00.000Z",
      ticket_price: "499.00",
      seats_available: 100,
    });
  });

  it("should display backend errors", () => {
    renderModal({
      error: "Event code already exists",
    });

    expect(screen.getByRole("alert"))
      .toHaveTextContent("Event code already exists");
  });

  it("should disable submission while loading", () => {
    renderModal({ loading: true });

    expect(
      screen.getByRole("button", {
        name: /saving/i,
      })
    ).toBeDisabled();
  });

  it("should close the modal", async () => {
    const onClose = vi.fn();

    renderModal({ onClose });

    await userEvent.setup().click(
      screen.getByRole("button", {
        name: /^cancel$/i,
      })
    );

    expect(onClose).toHaveBeenCalledOnce();
  });

  it("should not render when closed", () => {
    renderModal({ open: false });

    expect(screen.queryByRole("dialog"))
      .not.toBeInTheDocument();
  });
});