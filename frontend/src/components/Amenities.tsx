import {
  Accessibility,
  AirVent,
  Camera,
  Check,
  DraftingCompass,
  LampDesk,
  type LucideIcon,
  Monitor,
  Plug,
  Presentation,
  Printer,
  Projector,
  Video,
  Volume2,
  Wifi,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  "Air Conditioning": AirVent,
  "Desk Lamp": LampDesk,
  "Display Screen": Monitor,
  "Drafting Tables": DraftingCompass,
  "Power Outlets": Plug,
  Printer,
  Projector,
  "Sound System": Volume2,
  "Video Camera": Camera,
  "Video Conferencing": Video,
  "Wheelchair Access": Accessibility,
  Whiteboard: Presentation,
  "Wi-Fi": Wifi,
};

export function Amenities({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul aria-label="Amenities" className={className}>
      {items.map((item) => {
        const Icon = icons[item] ?? Check;
        return (
          <li key={item} className="flex items-center gap-2">
            <Icon aria-hidden="true" className="size-4 shrink-0 text-terracotta" />
            {item}
          </li>
        );
      })}
    </ul>
  );
}
