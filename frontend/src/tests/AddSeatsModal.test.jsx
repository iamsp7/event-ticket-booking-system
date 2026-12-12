import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";

import AddSeatsModal from "../components/AddSeatsModal";

describe("AddSeatsModal", () => {
  const event = {
    id: "event-123",
    name: "Music Festival",
    seats_available: 100,
  };

  const renderModal = (props = {}) =>
    render(
      <AddSeatsModal
        event={event}
        loading={false}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        {...props}
      />
    );

  it("should display selected event", () => {
    renderModal();

    expect(screen.getByText("Music Festival"))
      .toBeInTheDocument();
  });

  it("should display current available seats", () => {
    renderModal();

    expect(screen.getByTestId("current-seats"))
      .toHaveTextContent("100");
  });

  it("should preview updated seat availability", async () => {
    renderModal();

    await userEvent.setup().type(
      screen.getByLabelText("Seats to add"),
      "50"
    );

    expect(screen.getByTestId("updated-seats"))
      .toHaveTextContent("150");
  });

  it("should submit a valid seat quantity", async () => {
    const onSubmit = vi.fn();

    renderModal({ onSubmit });

    const user = userEvent.setup();

    await user.type(
      screen.getByLabelText("Seats to add"),
      "50"
    );

    await user.click(
      screen.getByRole("button", {
        name: /^add seats$/i,
      })
    );

    expect(onSubmit).toHaveBeenCalledWith(50);
  });

  it.each(["0", "-10", "1.5", "2147483648"])(
    "should reject invalid seat quantity %s",
    async (value) => {
      const onSubmit = vi.fn();

      renderModal({ onSubmit });

      const user = userEvent.setup();

      await user.type(
        screen.getByLabelText("Seats to add"),
        value
      );

      await user.click(
        screen.getByRole("button", {
          name: /^add seats$/i,
        })
      );

      expect(screen.getByRole("alert"))
        .toBeInTheDocument();

      expect(onSubmit).not.toHaveBeenCalled();
    }
  );

  it("should display backend errors", () => {
    renderModal({ error: "Seat limit exceeded" });

    expect(screen.getByRole("alert"))
      .toHaveTextContent("Seat limit exceeded");
  });

  it("should disable submission while loading", () => {
    renderModal({ loading: true });

    expect(
      screen.getByRole("button", {
        name: /adding/i,
      })
    ).toBeDisabled();
  });

  it("should not render without an event", () => {
    renderModal({ event: null });

    expect(screen.queryByRole("dialog"))
      .not.toBeInTheDocument();
  });
});