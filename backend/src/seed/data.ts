import type { Role } from "../models/User";

// Test accounts published in the exam brief. Only their hashes are stored.
export const users: { username: string; password: string; role: Role }[] = [
  { username: "student1", password: "pass1234", role: "student" },
  { username: "staff1", password: "pass1234", role: "staff" },
];

const room = (
  name: string,
  location: string,
  capacity: number,
  amenities: string[],
  description: string,
) => ({ name, location, capacity, amenities, description });

export const resources = [
  room("Library Study Room A", "Central Library, First Floor", 4, ["Whiteboard", "Wi-Fi", "Power Outlets"], "Quiet room beside the reference section, suited to small group revision."),
  room("Library Study Room B", "Central Library, First Floor", 6, ["Whiteboard", "Wi-Fi", "Display Screen"], "Bright corner room with a shared screen for group assignments."),
  room("Library Silent Pod 1", "Central Library, Second Floor", 1, ["Wi-Fi", "Power Outlets", "Desk Lamp"], "Single-person pod for focused individual study."),
  room("Library Silent Pod 2", "Central Library, Second Floor", 1, ["Wi-Fi", "Power Outlets", "Desk Lamp"], "Single-person pod overlooking the courtyard."),
  room("CS Project Room", "Computer Science Block, Ground Floor", 8, ["Projector", "Whiteboard", "Wi-Fi", "Power Outlets"], "Team room for final year project meetings and code reviews."),
  room("CS Discussion Room", "Computer Science Block, Second Floor", 6, ["Whiteboard", "Wi-Fi", "Air Conditioning"], "Discussion space close to the computer labs."),
  room("Engineering Seminar Room", "Engineering Block, First Floor", 20, ["Projector", "Sound System", "Air Conditioning", "Wi-Fi"], "Large room for seminars and presentation practice."),
  room("Engineering Drawing Room", "Engineering Block, Ground Floor", 10, ["Drafting Tables", "Whiteboard", "Power Outlets"], "Wide tables for technical drawing and design work."),
  room("Business Case Study Room", "Management Sciences Block, First Floor", 12, ["Display Screen", "Video Conferencing", "Wi-Fi"], "Conference-style table for case discussions and mock interviews."),
  room("Mathematics Tutorial Room", "Science Block, Third Floor", 10, ["Whiteboard", "Wi-Fi"], "Whiteboards on three walls for working through problems together."),
  room("Student Centre Meeting Room", "Student Centre, Ground Floor", 8, ["Display Screen", "Wi-Fi", "Wheelchair Access"], "Step-free room for study circles and society meetings."),
  room("Postgraduate Research Room", "Academic Block, Fourth Floor", 5, ["Wi-Fi", "Power Outlets", "Printer"], "Calm space for thesis writing and literature review."),
  room("Presentation Practice Room", "Academic Block, Second Floor", 6, ["Projector", "Video Camera", "Whiteboard"], "Rehearse a presentation and record it for feedback."),
  room("Evening Study Lounge", "Hostel Complex, Ground Floor", 16, ["Wi-Fi", "Power Outlets", "Air Conditioning"], "Relaxed shared tables for evening and weekend study."),
];
