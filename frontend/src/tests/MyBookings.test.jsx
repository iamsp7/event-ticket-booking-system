import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

import MyBookings from "../pages/MyBookings";

import * as bookingApi from "../api/bookingApi";
import * as eventApi from "../api/eventApi";

vi.mock("../api/bookingApi");
vi.mock("../api/eventApi");

describe("MyBookings", () => {
  const mockEvents = [
    {
      id: "event-123",
      name: "Music Festival",
      category: "Music",
      venue: "Pune",
      event_datetime: "2099-12-25T18:00:00+05:30",
    },
    {
      id: "event-456",
      name: "Tech Conference",
      category: "Technology",
      venue: "Mumbai",
      event_datetime: "2099-12-26T10:00:00+05:30",
    },
  ];

  const mockBookings = [
    {
      id: "booking-123",
      event_id: "event-123",
      user_id: "user-123",
      tickets: 2,
      total_price: "998.00",
      booked_at: "2026-12-12T05:41:25.496Z",
      status: "CONFIRMED",
    },
    {
      id: "booking-456",
      event_id: "event-456",
      user_id: "user-123",
      tickets: 1,
      total_price: "999.00",
      booked_at: "2026-12-11T05:41:25.496Z",
      status: "CANCELLED",
    },
  ];

  beforeEach(() => {
    vi.resetAllMocks();

    bookingApi.getMyBookings.mockResolvedValue(mockBookings);

    eventApi.getEvents.mockResolvedValue(mockEvents);
  });

  const renderPage = () =>
    render(
      <MemoryRouter>
        <MyBookings />
      </MemoryRouter>
    );

  it("should fetch and display bookings", async () => {
    renderPage();

    expect(
      await screen.findByText("Music Festival")
    ).toBeInTheDocument();

    expect(screen.getByText("Tech Conference"))
      .toBeInTheDocument();
  });

  it("should display loading state", () => {
    bookingApi.getMyBookings.mockReturnValue(
      new Promise(() => {})
    );

    renderPage();

    expect(screen.getByRole("status"))
      .toBeInTheDocument();
  });

  it("should display empty booking state", async () => {
    bookingApi.getMyBookings.mockResolvedValue([]);

    renderPage();

    expect(
      await screen.findByText("No bookings yet")
    ).toBeInTheDocument();
  });

  it("should handle API errors", async () => {
    bookingApi.getMyBookings.mockRejectedValue(
      new Error("Network error")
    );

    renderPage();

    expect(await screen.findByRole("alert"))
      .toHaveTextContent("Unable to load bookings");
  });

  it("should filter confirmed bookings", async () => {
    renderPage();

    await screen.findByText("Music Festival");

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", {
        name: /^confirmed$/i,
      })
    );

    expect(screen.getByText("Music Festival"))
      .toBeInTheDocument();

    expect(screen.queryByText("Tech Conference"))
      .not.toBeInTheDocument();
  });

  it("should filter cancelled bookings", async () => {
    renderPage();

    await screen.findByText("Music Festival");

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", {
        name: /^cancelled$/i,
      })
    );

    expect(screen.getByText("Tech Conference"))
      .toBeInTheDocument();

    expect(screen.queryByText("Music Festival"))
      .not.toBeInTheDocument();
  });

  it("should open cancellation confirmation", async () => {
    renderPage();

    const user = userEvent.setup();

    await user.click(
      await screen.findByRole("button", {
        name: /cancel booking/i,
      })
    );

    expect(screen.getByRole("dialog"))
      .toBeInTheDocument();

    expect(bookingApi.cancelBooking)
      .not.toHaveBeenCalled();
  });

  it("should cancel booking and update its status", async () => {
    bookingApi.cancelBooking.mockResolvedValue({
      ...mockBookings[0],
      status: "CANCELLED",
    });

    renderPage();

    const user = userEvent.setup();

    await user.click(
      await screen.findByRole("button", {
        name: /cancel booking/i,
      })
    );

    await user.click(
      screen.getByRole("button", {
        name: /yes, cancel/i,
      })
    );

    expect(bookingApi.cancelBooking)
      .toHaveBeenCalledWith("booking-123");

    const card = screen
      .getByText("Music Festival")
      .closest("article");

    expect(
      await within(card).findByText("CANCELLED")
    ).toBeInTheDocument();

    expect(screen.queryByRole("dialog"))
      .not.toBeInTheDocument();
  });

  it("should display cancellation errors", async () => {
    bookingApi.cancelBooking.mockRejectedValue({
      response: {
        status: 409,
        data: {
          detail: "Event has already started",
        },
      },
    });

    renderPage();

    const user = userEvent.setup();

    await user.click(
      await screen.findByRole("button", {
        name: /cancel booking/i,
      })
    );

    await user.click(
      screen.getByRole("button", {
        name: /yes, cancel/i,
      })
    );

    expect(await screen.findByRole("alert"))
      .toHaveTextContent("Event has already started");
  });

  it("should retry failed booking requests", async () => {
    bookingApi.getMyBookings.mockRejectedValueOnce(
      new Error("Network error")
    );

    renderPage();

    await screen.findByRole("alert");

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", {
        name: /try again/i,
      })
    );

    expect(
      await screen.findByText("Music Festival")
    ).toBeInTheDocument();
  });

  it("should display bookings when event data is unavailable", async () => {
    eventApi.getEvents.mockRejectedValue(
      new Error("Network error")
    );

    renderPage();

    expect(
      await screen.findAllByText("Event unavailable")
    ).toHaveLength(2);
  });

  it("should display booking statistics", async () => {
    renderPage();

    await screen.findByText("Music Festival");

    expect(screen.getByTestId("total-bookings"))
      .toHaveTextContent("2");

    expect(screen.getByTestId("confirmed-bookings"))
      .toHaveTextContent("1");

    expect(screen.getByTestId("cancelled-bookings"))
      .toHaveTextContent("1");
  });
});