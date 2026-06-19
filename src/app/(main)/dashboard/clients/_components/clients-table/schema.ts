export interface ClientRow {
  id: string;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  status: string;
  projectCount: number;
  createdAt: string;
}
