import type { StaticImageData } from "next/image";
import brickStudyRoom from "@/assets/photos/brick-study-room.jpg";
import cornerScreenRoom from "@/assets/photos/corner-screen-room.jpg";
import groupTableRoom from "@/assets/photos/group-table-room.jpg";
import loftMeetingRoom from "@/assets/photos/loft-meeting-room.jpg";
import longTablesRoom from "@/assets/photos/long-tables-room.jpg";
import lounge from "@/assets/photos/lounge.jpg";
import ovalTableRoom from "@/assets/photos/oval-table-room.jpg";
import projectorRoom from "@/assets/photos/projector-room.jpg";
import seminarRoom from "@/assets/photos/seminar-room.jpg";
import smallTableRoom from "@/assets/photos/small-table-room.jpg";
import whiteboardRoom from "@/assets/photos/whiteboard-room.jpg";
import windowBoardroom from "@/assets/photos/window-boardroom.jpg";

export interface RoomPhoto {
  src: StaticImageData;
  alt: string;
}

const photo = (src: StaticImageData, alt: string): RoomPhoto => ({ src, alt });

/** Also the landing page hero. */
export const heroPhoto = photo(
  brickStudyRoom,
  "Study room with green chairs, shared tables and two whiteboards on a brick wall",
);
const smallTable = photo(smallTableRoom, "Small table with chairs in front of a whiteboard");

const general = [
  smallTable,
  photo(groupTableRoom, "Long table lined with grey chairs"),
  photo(ovalTableRoom, "Oval table with office chairs in a sunlit room"),
  photo(whiteboardRoom, "Table with dark chairs in front of two whiteboards"),
];

// The API has no photos, so known rooms are matched to a suitable stock photo by name.
// Any other room gets one of the general photos, always the same one.
const byRoomName: Record<string, RoomPhoto> = {
  "Business Case Study Room": photo(windowBoardroom, "Boardroom table beside full-height windows"),
  "CS Discussion Room": general[3],
  "CS Project Room": photo(cornerScreenRoom, "White table by tall factory windows and a wall screen"),
  "Engineering Drawing Room": photo(longTablesRoom, "Two long work tables in a bright open room"),
  "Engineering Seminar Room": photo(seminarRoom, "Seminar room with tables arranged in a U shape"),
  "Evening Study Lounge": photo(lounge, "Lounge with sofas, armchairs and a shared table"),
  "Library Study Room A": smallTable,
  "Library Study Room B": photo(loftMeetingRoom, "Table with white chairs and a wall screen"),
  "Mathematics Tutorial Room": heroPhoto,
  "Postgraduate Research Room": general[2],
  "Presentation Practice Room": photo(projectorRoom, "Room with a projector screen and long tables"),
  "Student Centre Meeting Room": general[1],
};

export function roomPhoto(roomName: string): RoomPhoto {
  const known = byRoomName[roomName];
  if (known) return known;
  const sum = [...roomName].reduce((total, char) => total + char.charCodeAt(0), 0);
  return general[sum % general.length];
}
