import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

import Events from "../pages/Events";
import * as eventApi from "../api/eventApi";

vi.mock("../api/eventApi");

describe("Events Dashboard", () => {
  const mockEvents = [
  {
    id: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    event_code: "EVT001",
    name: "Music Festival",
    category: "Music",
    venue: "Pune",
    event_datetime: "2026-12-25T18:00:00+05:30",
    seats_available: 100,
    ticket_price: "499.00",
  },
  {
    id: "4fa85f64-5717-4562-b3fc-2c963f66afa7",
    event_code: "EVT002",
    name: "Tech Conference",
    category: "Technology",
    venue: "Mumbai",
    event_datetime: "2026-12-26T10:00:00+05:30",
    seats_available: 50,
    ticket_price: "999.00",
  },
];
  beforeEach(() => {
    vi.resetAllMocks();
    eventApi.getEvents.mockResolvedValue(mockEvents);
  });

  const renderEvents = () =>
    render(
      <MemoryRouter>
        <Events />
      </MemoryRouter>
    );

  it("should fetch and display events", async () => {
    renderEvents();

    expect(
      await screen.findByText("Music Festival")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Tech Conference")
    ).toBeInTheDocument();
  });

  it("should display loading state", () => {
    eventApi.getEvents.mockReturnValue(
      new Promise(() => {})
    );

    renderEvents();

    expect(screen.getByRole("status"))
      .toBeInTheDocument();
  });

  it("should display empty state", async () => {
    eventApi.getEvents.mockResolvedValue([]);

    renderEvents();

    expect(
      await screen.findByText("No events found")
    ).toBeInTheDocument();
  });

  it("should display API errors", async () => {
    eventApi.getEvents.mockRejectedValue(
      new Error("Network error")
    );

    renderEvents();

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Unable to load events");
  });

  it("should search events by name", async () => {
    eventApi.searchEvents.mockResolvedValue([
      mockEvents[0],
    ]);

    renderEvents();

    await screen.findByText("Tech Conference");

    const user = userEvent.setup();

    await user.type(
      screen.getByLabelText("Search by event name"),
      "Music"
    );

    await user.click(
      screen.getByRole("button", { name: /^search$/i })
    );

    expect(eventApi.searchEvents)
      .toHaveBeenCalledWith({ name: "Music" });

    expect(
      await screen.findByText("Music Festival")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Tech Conference")
    ).not.toBeInTheDocument();
  });

  it("should display advanced filters", async () => {
    renderEvents();

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", { name: /^filters$/i })
    );

    expect(screen.getByLabelText("Venue"))
      .toBeInTheDocument();

    expect(screen.getByLabelText("Category"))
      .toBeInTheDocument();

    expect(screen.getByLabelText("Minimum price"))
      .toBeInTheDocument();
  });

  it("should reset search filters", async () => {
    renderEvents();

    await screen.findByText("Music Festival");

    const user = userEvent.setup();

    const searchInput = screen.getByLabelText(
      "Search by event name"
    );

    await user.type(searchInput, "Music");

    await user.click(
      screen.getByRole("button", { name: /^reset$/i })
    );

    expect(searchInput).toHaveValue("");
    expect(eventApi.getEvents).toHaveBeenCalledTimes(2);
  });

  it("should retry failed requests", async () => {
    eventApi.getEvents.mockRejectedValueOnce(
      new Error("Network error")
    );

    renderEvents();

    await screen.findByRole("alert");

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", { name: /try again/i })
    );

    expect(
      await screen.findByText("Music Festival")
    ).toBeInTheDocument();
  });
});