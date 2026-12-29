import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import {
  AdminSession,
  AdminStatusInfo,
  AdminTeamMember,
  AgencyId,
  CreateQuotePayload,
  QuoteRecord,
  QuoteStatus,
  TeamCity,
} from '../types/admin';

function parseErrorMessage(data: unknown, fallback: string): string {
  if (data && typeof data === 'object' && 'error' in data) {
    const err = (data as { error?: unknown }).error;
    if (typeof err === 'string' && err.trim()) return err;
  }
  return fallback;
}

function mapSupabaseQuoteRow(row: Record<string, unknown>): QuoteRecord {
  return {
    id: String(row.id ?? ''),
    refCode: String(row.ref_code ?? ''),
    clientType: row.client_type === 'individual' ? 'individual' : 'company',
    agencyId: (['libreville', 'port-gentil', 'franceville', 'moanda'].includes(
      String(row.agency_id)
    )
      ? String(row.agency_id)
      : 'libreville') as AgencyId,
    agencyCity: String(row.agency_city ?? 'Libreville'),
    company: String(row.company ?? ''),
    contactName: String(row.contact_name ?? ''),
    email: String(row.email ?? ''),
    phone: String(row.phone ?? ''),
    sector: String(row.sector ?? ''),
    volume: String(row.volume ?? ''),
    services: Array.isArray(row.services) ? row.services.map(String) : [],
    details: String(row.details ?? ''),
    status: (['new', 'in_progress', 'quoted', 'closed'].includes(String(row.status))
      ? String(row.status)
      : 'new') as QuoteStatus,
    internalNotes: String(row.internal_notes ?? ''),
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

function mapSupabaseTeamRow(row: Record<string, unknown>): AdminTeamMember {
  const rawCity = String(row.city ?? 'Libreville');
  const city: TeamCity = ['Libreville', 'Port-Gentil', 'Franceville', 'Moanda'].includes(
    rawCity
  )
    ? (rawCity as TeamCity)
    : 'Libreville';
  return {
    id: String(row.id ?? ''),
    name: String(row.name ?? ''),
    role: String(row.role_fr ?? ''),
    roleEn: String(row.role_en ?? row.role_fr ?? ''),
    city,
    image: String(row.image ?? ''),
    isActive: row.is_active !== false,
  };
}

export async function submitQuoteRequest(
  payload: CreateQuotePayload
): Promise<{ saved: boolean; refCode: string }> {
  // Client-side honeypot & instant-submit guard before touching Supabase or API
  if (payload.website && payload.website.trim().length > 0) {
    return { saved: true, refCode: payload.refCode };
  }
  if (
    typeof payload.startedAt === 'number' &&
    Date.now() - payload.startedAt >= 0 &&
    Date.now() - payload.startedAt < 1200
  ) {
    return { saved: true, refCode: payload.refCode };
  }

  if (isSupabaseConfigured) {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from('quote_requests').insert({
        ref_code: payload.refCode,
        client_type: payload.clientType,
        agency_id: payload.agencyId,
        agency_city: payload.agencyCity,
        company: payload.company,
        contact_name: payload.contactName,
        email: payload.email,
        phone: payload.phone,
        sector: payload.sector,
        volume: payload.volume,
        services: payload.services,
        details: payload.details,
        status: 'new',
        internal_notes: '',
      });
      if (!error) {
        return { saved: true, refCode: payload.refCode };
      }
      return { saved: false, refCode: payload.refCode };
    }
  }

  try {
    const res = await fetch('/api/quotes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return { saved: false, refCode: payload.refCode };
    }
    const data = (await res.json()) as { refCode?: string };
    return { saved: true, refCode: data.refCode || payload.refCode };
  } catch {
    return { saved: false, refCode: payload.refCode };
  }
}

export async function fetchPublicTeamMembers(): Promise<AdminTeamMember[] | null> {
  if (isSupabaseConfigured) {
    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('team_members')
        .select('id, name, role_fr, role_en, city, image, is_active, sort_order')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });
      if (!error && Array.isArray(data) && data.length > 0) {
        return data.map((row) => mapSupabaseTeamRow(row as Record<string, unknown>));
      }
      return null;
    }
  }

  try {
    const res = await fetch('/api/public/team');
    if (!res.ok) return null;
    const data = (await res.json()) as { members?: AdminTeamMember[] | null };
    return Array.isArray(data.members) && data.members.length > 0 ? data.members : null;
  } catch {
    return null;
  }
}

export async function fetchAdminStatus(): Promise<AdminStatusInfo> {
  if (isSupabaseConfigured) {
    return {
      backend: 'supabase',
      configured: true,
      envManaged: true,
      setupRequired: false,
    };
  }

  try {
    const res = await fetch('/api/admin/status');
    if (!res.ok) {
      return {
        backend: 'unconfigured',
        configured: false,
        envManaged: false,
        setupRequired: false,
      };
    }
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        backend: 'unconfigured',
        configured: false,
        envManaged: false,
        setupRequired: false,
      };
    }
    return (await res.json()) as AdminStatusInfo;
  } catch {
    return {
      backend: 'unconfigured',
      configured: false,
      envManaged: false,
      setupRequired: false,
    };
  }
}

export async function setupFirstAdmin(
  email: string,
  password: string
): Promise<AdminSession> {
  const res = await fetch('/api/admin/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok || !data || typeof data.token !== 'string') {
    throw new Error(
      parseErrorMessage(data, 'Impossible d’initialiser le compte administrateur.')
    );
  }
  return {
    token: data.token,
    email: String(data.email ?? email),
    role: String(data.role ?? 'super_admin'),
    backend: 'server',
  };
}

export async function loginAdmin(
  backend: 'supabase' | 'server',
  email: string,
  password: string
): Promise<AdminSession> {
  if (backend === 'supabase') {
    const supabase = getSupabaseClient();
    if (!supabase) {
      throw new Error('Client Supabase non initialisé.');
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error || !data.session || !data.user) {
      throw new Error('Identifiants administrateur invalides.');
    }

    // Verify user is registered in public.admin_users whitelist
    const { data: adminRow, error: roleError } = await supabase
      .from('admin_users')
      .select('role, email')
      .eq('user_id', data.user.id)
      .maybeSingle();

    if (roleError || !adminRow) {
      await supabase.auth.signOut();
      throw new Error('Ce compte n’est pas autorisé à accéder au back-office.');
    }

    return {
      token: data.session.access_token,
      email: String(adminRow.email ?? data.user.email ?? email),
      role: String(adminRow.role ?? 'admin'),
      backend: 'supabase',
    };
  }

  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok || !data || typeof data.token !== 'string') {
    throw new Error(parseErrorMessage(data, 'Identifiants administrateur invalides.'));
  }
  return {
    token: data.token,
    email: String(data.email ?? email),
    role: String(data.role ?? 'super_admin'),
    backend: 'server',
  };
}

export async function logoutAdmin(session: AdminSession): Promise<void> {
  if (session.backend === 'supabase') {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  }
}

export async function fetchAdminQuotes(session: AdminSession): Promise<QuoteRecord[]> {
  if (session.backend === 'supabase') {
    const supabase = getSupabaseClient();
    if (!supabase) throw new Error('Supabase indisponible.');
    const { data, error } = await supabase
      .from('quote_requests')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      throw new Error('Impossible de charger les demandes de devis depuis Supabase.');
    }
    return (data || []).map((row) => mapSupabaseQuoteRow(row as Record<string, unknown>));
  }

  const res = await fetch('/api/admin/quotes', {
    headers: { Authorization: `Bearer ${session.token}` },
  });
  const data = (await res.json().catch(() => null)) as {
    quotes?: QuoteRecord[];
    error?: string;
  } | null;
  if (!res.ok) {
    throw new Error(parseErrorMessage(data, 'Impossible de charger les demandes de devis.'));
  }
  return Array.isArray(data?.quotes) ? data.quotes : [];
}

export async function updateAdminQuote(
  session: AdminSession,
  id: string,
  updates: { status?: QuoteStatus; internalNotes?: string }
): Promise<QuoteRecord> {
  if (session.backend === 'supabase') {
    const supabase = getSupabaseClient();
    if (!supabase) throw new Error('Supabase indisponible.');
    const payload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (updates.status !== undefined) payload.status = updates.status;
    if (updates.internalNotes !== undefined) payload.internal_notes = updates.internalNotes;

    const { data, error } = await supabase
      .from('quote_requests')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();
    if (error || !data) {
      throw new Error('Mise à jour impossible sur Supabase.');
    }
    return mapSupabaseQuoteRow(data as Record<string, unknown>);
  }

  const res = await fetch(`/api/admin/quotes/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.token}`,
    },
    body: JSON.stringify(updates),
  });
  const data = (await res.json().catch(() => null)) as {
    quote?: QuoteRecord;
    error?: string;
  } | null;
  if (!res.ok || !data?.quote) {
    throw new Error(parseErrorMessage(data, 'Impossible de mettre à jour la demande.'));
  }
  return data.quote;
}

export async function deleteAdminQuote(session: AdminSession, id: string): Promise<void> {
  if (session.backend === 'supabase') {
    const supabase = getSupabaseClient();
    if (!supabase) throw new Error('Supabase indisponible.');
    const { error } = await supabase.from('quote_requests').delete().eq('id', id);
    if (error) throw new Error('Suppression impossible sur Supabase.');
    return;
  }

  const res = await fetch(`/api/admin/quotes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${session.token}` },
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(parseErrorMessage(data, 'Impossible de supprimer la demande.'));
  }
}

export async function fetchAdminTeam(
  session: AdminSession
): Promise<AdminTeamMember[] | null> {
  if (session.backend === 'supabase') {
    const supabase = getSupabaseClient();
    if (!supabase) throw new Error('Supabase indisponible.');
    const { data, error } = await supabase
      .from('team_members')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error || !Array.isArray(data) || data.length === 0) return null;
    return data.map((row) => mapSupabaseTeamRow(row as Record<string, unknown>));
  }

  const res = await fetch('/api/admin/team', {
    headers: { Authorization: `Bearer ${session.token}` },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { members?: AdminTeamMember[] | null };
  return Array.isArray(data.members) ? data.members : null;
}

export async function saveAdminTeam(
  session: AdminSession,
  members: AdminTeamMember[]
): Promise<AdminTeamMember[]> {
  if (session.backend === 'supabase') {
    const supabase = getSupabaseClient();
    if (!supabase) throw new Error('Supabase indisponible.');
    const rows = members.map((m, idx) => ({
      id: m.id,
      name: m.name,
      role_fr: m.role,
      role_en: m.roleEn || m.role,
      city: m.city,
      image: m.image,
      sort_order: idx,
      is_active: m.isActive !== false,
      updated_at: new Date().toISOString(),
    }));
    const { error } = await supabase.from('team_members').upsert(rows, { onConflict: 'id' });
    if (error) {
      throw new Error('Enregistrement impossible sur Supabase.');
    }
    return members;
  }

  const res = await fetch('/api/admin/team', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.token}`,
    },
    body: JSON.stringify({ members }),
  });
  const data = (await res.json().catch(() => null)) as {
    members?: AdminTeamMember[];
    error?: string;
  } | null;
  if (!res.ok || !Array.isArray(data?.members)) {
    throw new Error(parseErrorMessage(data, 'Impossible d’enregistrer l’équipe.'));
  }
  return data.members;
}

export async function changeServerAdminPassword(
  session: AdminSession,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const res = await fetch('/api/admin/change-password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.token}`,
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(parseErrorMessage(data, 'Impossible de modifier le mot de passe.'));
  }
}
