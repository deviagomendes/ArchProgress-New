import { ProjectCalendar } from "./_components/project-calendar";

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-semibold text-2xl tracking-tight">Calendário</h1>
        <p className="text-muted-foreground text-sm">Visualize prazos, visitas e marcos dos projetos.</p>
      </div>
      <ProjectCalendar />
    </div>
  );
}
