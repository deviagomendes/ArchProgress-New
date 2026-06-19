export interface RecentProjectRow {
  id: string;
  name: string;
  description: string | null;
  status: string;
  progress: number;
  stageCount: number;
  clientCount: number;
  createdAt: string;
}
