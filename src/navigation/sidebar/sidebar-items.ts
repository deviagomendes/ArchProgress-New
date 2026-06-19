import {
  Building2,
  Calendar,
  ClipboardList,
  FileText,
  type LucideIcon,
  MessageSquare,
  Settings,
  Users,
} from "lucide-react";

export interface NavSubItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  comingSoon?: boolean;
  newTab?: boolean;
  isNew?: boolean;
}

export interface NavMainItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  subItems?: NavSubItem[];
  comingSoon?: boolean;
  newTab?: boolean;
  isNew?: boolean;
}

export interface NavGroup {
  id: number;
  label?: string;
  items: NavMainItem[];
}

export const sidebarItems: NavGroup[] = [
  {
    id: 1,
    label: "Principal",
    items: [
      {
        title: "Projetos",
        url: "/dashboard/projects",
        icon: Building2,
      },
      {
        title: "Etapas",
        url: "/dashboard/stages",
        icon: ClipboardList,
      },
      {
        title: "Diário de Obra",
        url: "/dashboard/diary",
        icon: FileText,
      },
      {
        title: "Pendências",
        url: "/dashboard/issues",
        icon: MessageSquare,
      },
      {
        title: "Clientes",
        url: "/dashboard/clients",
        icon: Users,
      },
    ],
  },
  {
    id: 2,
    label: "Gestão",
    items: [
      {
        title: "Calendário",
        url: "/dashboard/calendar",
        icon: Calendar,
      },
      {
        title: "Configurações",
        url: "/dashboard/settings",
        icon: Settings,
      },
    ],
  },
];
