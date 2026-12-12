import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";

import CancelBookingModal from "../components/CancelBookingModal";

describe("CancelBookingModal", () => {
  const booking = {
    id: "booking-123",
    tickets: 2,
    total_price: "998.00",
  };

  const renderModal = (props = {}) =>
    render(
      <CancelBookingModal
        booking={booking}
        eventName="Music Festival"
        loading={false}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        {...props}
      />
    );

  it("should display cancellation confirmation", () => {
    renderModal();

    expect(screen.getByRole("dialog"))
      .toBeInTheDocument();

    expect(screen.getByText(/Music Festival/))
      .toBeInTheDocument();
  });

  it("should close without cancelling", async () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();

    renderModal({ onClose, onConfirm });

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", {
        name: /keep booking/i,
      })
    );

    expect(onClose).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("should confirm cancellation", async () => {
    const onConfirm = vi.fn();

    renderModal({ onConfirm });

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", {
        name: /yes, cancel/i,
      })
    );

    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("should disable actions while cancelling", () => {
    renderModal({ loading: true });

    expect(
      screen.getByRole("button", {
        name: /cancelling/i,
      })
    ).toBeDisabled();

    expect(
      screen.getByRole("button", {
        name: /keep booking/i,
      })
    ).toBeDisabled();
  });

  it("should not render without a selected booking", () => {
    renderModal({ booking: null });

    expect(screen.queryByRole("dialog"))
      .not.toBeInTheDocument();
  });
});