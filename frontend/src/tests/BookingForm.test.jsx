import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";

import BookingForm from "../components/BookingForm";

describe("BookingForm", () => {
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

  const renderForm = (overrides = {}, props = {}) =>
    render(
      <BookingForm
        event={{ ...mockEvent, ...overrides }}
        onBook={vi.fn()}
        loading={false}
        {...props}
      />
    );

  it("should display initial ticket quantity", () => {
    renderForm();

    expect(
      screen.getByTestId("ticket-quantity")
    ).toHaveTextContent("1");
  });

  it("should increase ticket quantity", async () => {
    renderForm();

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", {
        name: "Increase tickets",
      })
    );

    expect(
      screen.getByTestId("ticket-quantity")
    ).toHaveTextContent("2");
  });

  it("should decrease ticket quantity", async () => {
    renderForm();

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", {
        name: "Increase tickets",
      })
    );

    await user.click(
      screen.getByRole("button", {
        name: "Decrease tickets",
      })
    );

    expect(
      screen.getByTestId("ticket-quantity")
    ).toHaveTextContent("1");
  });

  it("should not allow quantity below one", () => {
    renderForm();

    expect(
      screen.getByRole("button", {
        name: "Decrease tickets",
      })
    ).toBeDisabled();
  });

  it("should not exceed available seats", async () => {
    renderForm({ seats_available: 2 });

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", {
        name: "Increase tickets",
      })
    );

    expect(
      screen.getByRole("button", {
        name: "Increase tickets",
      })
    ).toBeDisabled();
  });

  it("should calculate the total price", async () => {
    renderForm();

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", {
        name: "Increase tickets",
      })
    );

    expect(
      screen.getByTestId("total-price")
    ).toHaveTextContent("₹998");
  });

  it("should disable booking for sold-out events", () => {
    renderForm({ seats_available: 0 });

    expect(
      screen.getByRole("button", {
        name: /sold out/i,
      })
    ).toBeDisabled();
  });

  it("should disable booking for past events", () => {
    renderForm({
      event_datetime: "2020-01-01T10:00:00+05:30",
    });

    expect(
      screen.getByRole("button", {
        name: /event ended/i,
      })
    ).toBeDisabled();
  });

  it("should submit the selected ticket quantity", async () => {
    const mockBook = vi.fn();

    renderForm({}, { onBook: mockBook });

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", {
        name: "Increase tickets",
      })
    );

    await user.click(
      screen.getByRole("button", {
        name: /confirm booking/i,
      })
    );

    expect(mockBook).toHaveBeenCalledWith(2);
  });

  it("should disable booking while submitting", () => {
    renderForm({}, { loading: true });

    expect(
      screen.getByRole("button", {
        name: /booking tickets/i,
      })
    ).toBeDisabled();
  });
});