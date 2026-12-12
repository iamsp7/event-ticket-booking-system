import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";

import DeleteEventModal from "../components/DeleteEventModal";

describe("DeleteEventModal", () => {
  const event = {
    id: "event-123",
    name: "Music Festival",
    event_code: "EVT001",
  };

  const renderModal = (props = {}) =>
    render(
      <DeleteEventModal
        event={event}
        loading={false}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        {...props}
      />
    );

  it("should display delete confirmation", () => {
    renderModal();

    expect(screen.getByRole("dialog"))
      .toBeInTheDocument();

    expect(screen.getByText("Music Festival"))
      .toBeInTheDocument();
  });

  it("should confirm event deletion", async () => {
    const onConfirm = vi.fn();

    renderModal({ onConfirm });

    await userEvent.setup().click(
      screen.getByRole("button", {
        name: /delete event/i,
      })
    );

    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("should cancel without deleting", async () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();

    renderModal({ onClose, onConfirm });

    await userEvent.setup().click(
      screen.getByRole("button", {
        name: /^cancel$/i,
      })
    );

    expect(onClose).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("should disable actions while deleting", () => {
    renderModal({ loading: true });

    expect(
      screen.getByRole("button", {
        name: /deleting/i,
      })
    ).toBeDisabled();

    expect(
      screen.getByRole("button", {
        name: /^cancel$/i,
      })
    ).toBeDisabled();
  });

  it("should display deletion errors", () => {
    renderModal({
      error: "Cannot delete this event",
    });

    expect(screen.getByRole("alert"))
      .toHaveTextContent("Cannot delete this event");
  });

  it("should not render without an event", () => {
    renderModal({ event: null });

    expect(screen.queryByRole("dialog"))
      .not.toBeInTheDocument();
  });
});