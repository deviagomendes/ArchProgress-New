"use client";

import * as React from "react";

import { useCalendarController } from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import listPlugin from "@fullcalendar/react/list";
import multiMonthPlugin from "@fullcalendar/react/multimonth";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import { differenceInCalendarDays, endOfMonth, format, startOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { EventCalendarViews } from "./event-calendar-views";
import { sampleEvents } from "./sample-events";

const views = [
  { value: "dayGridMonth", label: "Mês" },
  { value: "timeGridWeek", label: "Semana" },
  { value: "timeGridDay", label: "Dia" },
];

const calendars = [
  { value: "all", label: "Todos os calendários" },
  { value: "work", label: "Trabalho" },
  { value: "visits", label: "Visitas técnicas" },
  { value: "deadlines", label: "Prazos" },
];

const plugins = [dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin, multiMonthPlugin];

export function ProjectCalendar() {
  const controller = useCalendarController();
  const [eventCount, setEventCount] = React.useState(0);
  const [selectedCalendar, setSelectedCalendar] = React.useState(calendars[0].value);
  const [dateInfo, setDateInfo] = React.useState(() => {
    const now = new Date();
    return {
      title: format(now, "MMMM yyyy", { locale: ptBR }),
      days: differenceInCalendarDays(endOfMonth(now), startOfMonth(now)) + 1,
    };
  });

  const filteredEvents = React.useMemo(() => {
    if (selectedCalendar === "all") return sampleEvents;
    return sampleEvents.filter((event) => event.calendar === selectedCalendar);
  }, [selectedCalendar]);

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-md border">
        <div className="flex flex-col gap-4 border-b bg-sidebar p-4 text-sidebar-foreground lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 shrink-0 flex-col gap-1">
            <div className="font-medium text-lg capitalize leading-none">{dateInfo.title}</div>
            <p className="text-muted-foreground text-sm">
              {dateInfo.days} dias - {eventCount} eventos
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select value={selectedCalendar} onValueChange={setSelectedCalendar}>
              <SelectTrigger className="w-full sm:w-44">
                <CalendarIcon className="size-4" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="start">
                <SelectGroup>
                  {calendars.map((calendar) => (
                    <SelectItem key={calendar.value} value={calendar.value}>
                      {calendar.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <ButtonGroup>
              <Button size="icon" variant="outline" onClick={() => controller.prev()}>
                <ChevronLeft className="size-4" />
              </Button>
              <Button variant="outline" onClick={() => controller.today()}>
                Hoje
              </Button>
              <Button size="icon" variant="outline" onClick={() => controller.next()}>
                <ChevronRight className="size-4" />
              </Button>
            </ButtonGroup>
            <Select
              value={controller.view?.type ?? views[0].value}
              onValueChange={(value) => controller.changeView(value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="start">
                <SelectGroup>
                  {views.map((v) => (
                    <SelectItem key={v.value} value={v.value}>
                      {v.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <Button>
              <Plus className="size-4" />
              Novo evento
            </Button>
          </div>
        </div>

        <EventCalendarViews
          controller={controller}
          initialView={views[0].value}
          plugins={[...plugins]}
          popoverCloseContent={() => <XIcon className="size-5 text-muted-foreground group-hover:text-foreground" />}
          events={filteredEvents}
          nowIndicator
          datesSet={(info) => {
            setDateInfo({
              title: info.view.title,
              days: differenceInCalendarDays(info.view.currentEnd, info.view.currentStart),
            });
            setEventCount(
              filteredEvents.filter((event) => {
                const start = new Date(event.start);
                return start >= info.start && start < info.end;
              }).length,
            );
          }}
        />
      </div>
    </div>
  );
}
