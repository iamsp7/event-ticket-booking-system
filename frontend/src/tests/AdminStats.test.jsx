import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";

import AdminStats from "../components/AdminStats";

describe("AdminStats", () => {
  const mockEvents = [
    {
      id: "event-1",
      name: "Music Festival",
      event_datetime: "2099-12-25T18:00:00+05:30",
      seats_available: 100,
    },
    {
      id: "event-2",
      name: "Tech Conference",
      event_datetime: "2099-12-26T10:00:00+05:30",
      seats_available: 50,
    },
    {
      id: "event-3",
      name: "Comedy Night",
      event_datetime: "2099-12-27T18:00:00+05:30",
      seats_available: 0,
    },
    {
      id: "event-4",
      name: "Past Event",
      event_datetime: "2020-01-01T10:00:00+05:30",
      seats_available: 20,
    },
  ];

  it("should display total events", () => {
    render(<AdminStats events={mockEvents} />);

    expect(screen.getByTestId("total-events"))
      .toHaveTextContent("4");
  });

  it("should display upcoming events", () => {
    render(<AdminStats events={mockEvents} />);

    expect(screen.getByTestId("upcoming-events"))
      .toHaveTextContent("3");
  });

  it("should calculate available upcoming seats", () => {
    render(<AdminStats events={mockEvents} />);

    expect(screen.getByTestId("available-seats"))
      .toHaveTextContent("150");
  });

  it("should display sold-out upcoming events", () => {
    render(<AdminStats events={mockEvents} />);

    expect(screen.getByTestId("sold-out-events"))
      .toHaveTextContent("1");
  });

  it("should handle an empty event list", () => {
    render(<AdminStats events={[]} />);

    [
      "total-events",
      "upcoming-events",
      "available-seats",
      "sold-out-events",
    ].forEach((id) => {
      expect(screen.getByTestId(id))
        .toHaveTextContent("0");
    });
  });
});