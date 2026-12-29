export type QuoteStatus = 'new' | 'in_progress' | 'quoted' | 'closed';

export type QuoteClientType = 'company' | 'individual';

export type AgencyId = 'libreville' | 'port-gentil' | 'franceville' | 'moanda';

export type TeamCity = 'Libreville' | 'Port-Gentil' | 'Franceville' | 'Moanda';

export interface QuoteRecord {
  id: string;
  refCode: string;
  clientType: QuoteClientType;
  agencyId: AgencyId;
  agencyCity: string;
  company: string;
  contactName: string;
  email: string;
  phone: string;
  sector: string;
  volume: string;
  services: string[];
  details: string;
  status: QuoteStatus;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateQuotePayload {
  refCode: string;
  clientType: QuoteClientType;
  agencyId: AgencyId;
  agencyCity: string;
  company: string;
  contactName: string;
  email: string;
  phone: string;
  sector: string;
  volume: string;
  services: string[];
  details: string;
  website?: string;
  startedAt?: number;
}

export interface AdminTeamMember {
  id: string;
  name: string;
  role: string;
  roleEn?: string;
  city: TeamCity;
  image: string;
  isActive?: boolean;
}

export type AdminAuthBackend = 'supabase' | 'server' | 'unconfigured';

export interface AdminStatusInfo {
  backend: AdminAuthBackend;
  configured: boolean;
  envManaged: boolean;
  setupRequired: boolean;
  adminEmailHint?: string;
}

export interface AdminSession {
  token: string;
  email: string;
  role: string;
  backend: 'supabase' | 'server';
}
