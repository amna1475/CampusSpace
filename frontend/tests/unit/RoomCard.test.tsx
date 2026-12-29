import { render, screen } from "@testing-library/react";
import { RoomCard } from "@/components/RoomCard";

const room = {
  id: "room-1",
  name: "Library Study Room A",
  description: "Quiet room",
  location: "Central Library, First Floor",
  capacity: 4,
  amenities: ["Wi-Fi", "Whiteboard"],
  available: true,
};

test("shows the room's name, location, capacity, amenities and availability", () => {
  render(<RoomCard room={room} />);

  expect(screen.getByRole("heading", { name: "Library Study Room A" })).toBeInTheDocument();
  expect(screen.getByText("Central Library, First Floor")).toBeInTheDocument();
  expect(screen.getByText("Seats 4")).toBeInTheDocument();
  expect(screen.getByText("Wi-Fi")).toBeInTheDocument();
  expect(screen.getByText("Available now")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "View Library Study Room A" })).toHaveAttribute(
    "href",
    "/resources/room-1",
  );
});

test("shows when the room is in use", () => {
  render(<RoomCard room={{ ...room, available: false }} />);

  expect(screen.getByText("In use now")).toBeInTheDocument();
  expect(screen.queryByText("Available now")).not.toBeInTheDocument();
});
