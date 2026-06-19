import { setDate, setHours, setMinutes, startOfMonth } from "date-fns";

const monthStart = startOfMonth(new Date());
const d = (day: number) => setDate(monthStart, day);
const dt = (day: number, hour: number, min = 0) => setMinutes(setHours(setDate(monthStart, day), hour), min);

export const sampleEvents = [
  { title: "Reunião de alinhamento", start: dt(2, 9), end: dt(2, 10), calendar: "work" },
  { title: "Visita técnica - Aurora", start: dt(4, 14), end: dt(4, 15), calendar: "visits" },
  { title: "Prazo: projeto estrutural", start: d(6), allDay: true, calendar: "deadlines" },
  { title: "Visita técnica - Central", start: dt(10, 10), end: dt(10, 11), calendar: "visits" },
  { title: "Entrega de memorial", start: d(14), allDay: true, calendar: "deadlines" },
  { title: "Reunião com cliente", start: dt(18, 15), end: dt(18, 16), calendar: "work" },
  { title: "Vistoria final", start: d(24), allDay: true, calendar: "visits" },
];
