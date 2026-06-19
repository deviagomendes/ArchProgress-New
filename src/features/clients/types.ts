/**
 * Client DTO types — safe for UI exposure.
 */

/** Client profile list item. */
export interface ClientListItemDTO {
  id: string;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  status: string;
  projectCount: number;
  createdAt: string;
}
