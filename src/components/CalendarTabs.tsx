import { Tab, Tabs } from "@mui/material";
import EventNoteRoundedIcon from "@mui/icons-material/EventNoteRounded";
import MeetingRoomRoundedIcon from "@mui/icons-material/MeetingRoomRounded";
import WidgetsRoundedIcon from "@mui/icons-material/WidgetsRounded";
import type { CalendarScope } from "../utils/calendar";

const TABS: { value: CalendarScope; label: string; Icon: typeof EventNoteRoundedIcon }[] = [
  { value: "todas", label: "Todas las reservas", Icon: EventNoteRoundedIcon },
  { value: "espacios", label: "Solo espacios", Icon: MeetingRoomRoundedIcon },
  { value: "recursos", label: "Solo recursos", Icon: WidgetsRoundedIcon },
];

interface CalendarTabsProps {
  value: CalendarScope;
  onChange: (scope: CalendarScope) => void;
}

export default function CalendarTabs({ value, onChange }: CalendarTabsProps) {
  return (
    <Tabs
      value={value}
      onChange={(_, scope: CalendarScope) => onChange(scope)}
      variant="scrollable"
      scrollButtons={false}
      aria-label="Tipo de reserva"
    >
      {TABS.map(({ value: scope, label, Icon }) => (
        <Tab key={scope} value={scope} label={label} icon={<Icon />} iconPosition="start" />
      ))}
    </Tabs>
  );
}
