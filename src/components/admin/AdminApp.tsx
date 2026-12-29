import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Building2,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Moon,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  ShieldCheck,
  Sun,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import schemaSql from '../../../supabase/schema.sql?raw';
import {
  BRAND_INFO,
  getRealImageObjectClass,
  TEAM_MEMBERS,
} from '../../data/cahmacData';
import { Theme } from '../../i18n/translations';
import {
  changeServerAdminPassword,
  deleteAdminQuote,
  fetchAdminQuotes,
  fetchAdminStatus,
  fetchAdminTeam,
  logoutAdmin,
  saveAdminTeam,
  updateAdminQuote,
} from '../../services/adminApi';
import {
  AdminSession,
  AdminStatusInfo,
  AdminTeamMember,
  AgencyId,
  QuoteRecord,
  QuoteStatus,
  TeamCity,
} from '../../types/admin';
import { ResilientImage } from '../ResilientImage';
import { AdminLoginView } from './AdminLoginView';

interface AdminAppProps {
  theme: Theme;
  onToggleTheme: () => void;
  onBackToSite: () => void;
}

type AdminSection = 'overview' | 'quotes' | 'team' | 'supabase' | 'security';

const CITIES: TeamCity[] = ['Libreville', 'Port-Gentil', 'Franceville', 'Moanda'];

const AGENCIES: { id: AgencyId; city: TeamCity }[] = [
  { id: 'libreville', city: 'Libreville' },
  { id: 'port-gentil', city: 'Port-Gentil' },
  { id: 'franceville', city: 'Franceville' },
  { id: 'moanda', city: 'Moanda' },
];

const STATUS_META: Record<
  QuoteStatus,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
  }
> = {
  new: {
    label: 'Nouvelle',
    shortLabel: 'Nouvelle',
    badgeClass:
      'bg-[#FEF3C7] text-[#92400E] border-[#D97706]/30 dark:bg-[#F59E0B]/15 dark:text-[#FCD34D] dark:border-[#F59E0B]/30',
  },
  in_progress: {
    label: 'En cours',
    shortLabel: 'En cours',
    badgeClass:
      'bg-[#E0F2FE] text-[#075985] border-[#0284C7]/30 dark:bg-[#38BDF8]/15 dark:text-[#7DD3FC] dark:border-[#38BDF8]/30',
  },
  quoted: {
    label: 'Devis envoyé',
    shortLabel: 'Devis envoyé',
    badgeClass:
      'bg-[#ECFDF5] text-[#065F46] border-[#059669]/30 dark:bg-[#10B981]/15 dark:text-[#6EE7B7] dark:border-[#10B981]/30',
  },
  closed: {
    label: 'Traitée',
    shortLabel: 'Traitée',
    badgeClass:
      'bg-[#EDF3EF] text-[#374740] border-[#0C1912]/15 dark:bg-white/10 dark:text-[#C7D3CC] dark:border-white/15',
  },
};

function StatusIcon({ status }: { status: QuoteStatus }) {
  if (status === 'new') return <Inbox className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  if (status === 'in_progress') {
    return <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  }
  if (status === 'quoted') return <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  return <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
}

function StatusBadge({ status }: { status: QuoteStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap ${meta.badgeClass}`}
    >
      <StatusIcon status={status} />
      <span>{meta.label}</span>
    </span>
  );
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function csvCell(value: string): string {
  const raw = String(value ?? '');
  // Neutralize spreadsheet formula injection characters
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function buildQuoteSummaryText(q: QuoteRecord): string {
  return [
    `Référence : ${q.refCode}`,
    `Date : ${formatDateTime(q.createdAt)}`,
    `Statut : ${STATUS_META[q.status].label}`,
    `Profil : ${q.clientType === 'individual' ? 'Particulier' : 'Entreprise'}`,
    `Agence : CAHMAC ${q.agencyCity}`,
    q.company ? `Entreprise : ${q.company}` : '',
    `Contact : ${q.contactName}`,
    `E-mail : ${q.email}`,
    `Téléphone : ${q.phone}`,
    q.sector ? `Secteur : ${q.sector}` : '',
    q.volume ? `Volume : ${q.volume}` : '',
    q.services.length > 0 ? `Prestations :\n${q.services.map((s) => `- ${s}`).join('\n')}` : '',
    q.details ? `Précisions :\n${q.details}` : '',
    q.internalNotes ? `Notes internes :\n${q.internalNotes}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

function slugifyId(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || `membre-${Date.now()}`
  );
}

const DEFAULT_ADMIN_TEAM: AdminTeamMember[] = TEAM_MEMBERS.map((m) => ({
  id: m.id,
  name: m.name,
  role: m.role,
  roleEn: m.role,
  city: m.city,
  image: m.image,
  isActive: true,
}));

export function AdminApp({ theme, onToggleTheme, onBackToSite }: AdminAppProps) {
  const [statusLoading, setStatusLoading] = useState(true);
  const [status, setStatus] = useState<AdminStatusInfo>({
    backend: 'unconfigured',
    configured: false,
    envManaged: false,
    setupRequired: false,
  });
  // Session token is kept strictly in React memory (never persisted in Web Storage)
  const [session, setSession] = useState<AdminSession | null>(null);

  const [section, setSection] = useState<AdminSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [quotes, setQuotes] = useState<QuoteRecord[]>([]);
  const [team, setTeam] = useState<AdminTeamMember[]>(DEFAULT_ADMIN_TEAM);
  const [teamDirty, setTeamDirty] = useState(false);
  const [teamSaving, setTeamSaving] = useState(false);

  const [dataLoading, setDataLoading] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Quotes filter state
  const [quoteSearch, setQuoteSearch] = useState('');
  const [quoteStatusFilter, setQuoteStatusFilter] = useState<'all' | QuoteStatus>('all');
  const [quoteAgencyFilter, setQuoteAgencyFilter] = useState<'all' | AgencyId>('all');
  const [quoteProfileFilter, setQuoteProfileFilter] = useState<'all' | 'company' | 'individual'>(
    'all'
  );

  // Active quote drawer state
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<QuoteStatus>('new');
  const [draftNotes, setDraftNotes] = useState('');
  const [quoteSaving, setQuoteSaving] = useState(false);
  const [confirmDeleteQuoteId, setConfirmDeleteQuoteId] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Team UI state
  const [teamSearch, setTeamSearch] = useState('');
  const [teamCityFilter, setTeamCityFilter] = useState<'all' | TeamCity>('all');
  const [confirmDeleteMemberId, setConfirmDeleteMemberId] = useState<string | null>(null);
  const [editingMember, setEditingMember] = useState<AdminTeamMember | null>(null);
  const [isNewMember, setIsNewMember] = useState(false);
  const [memberFormError, setMemberFormError] = useState<string | null>(null);

  // Supabase SQL copy feedback
  const [copiedSql, setCopiedSql] = useState(false);

  // Security password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const showNotice = useCallback((type: 'success' | 'error', text: string) => {
    setBanner({ type, text });
    window.setTimeout(() => {
      setBanner((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  // Load backend status once
  useEffect(() => {
    let active = true;
    setStatusLoading(true);
    fetchAdminStatus()
      .then((info) => {
        if (active) setStatus(info);
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadWorkspaceData = useCallback(async (activeSession: AdminSession) => {
    setDataLoading(true);
    try {
      const [loadedQuotes, loadedTeam] = await Promise.all([
        fetchAdminQuotes(activeSession),
        fetchAdminTeam(activeSession),
      ]);
      setQuotes(loadedQuotes);
      if (loadedTeam && loadedTeam.length > 0) {
        setTeam(loadedTeam);
      } else {
        setTeam(DEFAULT_ADMIN_TEAM);
      }
      setTeamDirty(false);
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Impossible de charger les données.'
      );
    } finally {
      setDataLoading(false);
    }
  }, [showNotice]);

  useEffect(() => {
    if (session) {
      void loadWorkspaceData(session);
    }
  }, [session, loadWorkspaceData]);

  const selectedQuote = useMemo(
    () => quotes.find((q) => q.id === selectedQuoteId) || null,
    [quotes, selectedQuoteId]
  );

  useEffect(() => {
    if (selectedQuote) {
      setDraftStatus(selectedQuote.status);
      setDraftNotes(selectedQuote.internalNotes);
      setConfirmDeleteQuoteId(null);
      setCopiedSummary(false);
    }
  }, [selectedQuote]);

  // Close drawer/modal on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editingMember) setEditingMember(null);
        else if (selectedQuoteId) setSelectedQuoteId(null);
        else if (mobileMenuOpen) setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingMember, selectedQuoteId, mobileMenuOpen]);

  const handleAuthenticated = (nextSession: AdminSession) => {
    setSession(nextSession);
    setStatus((prev) => ({ ...prev, setupRequired: false }));
    setSection('overview');
  };

  const handleSignOut = async () => {
    if (session) {
      await logoutAdmin(session);
    }
    setSession(null);
    setQuotes([]);
    setSelectedQuoteId(null);
    setTeamDirty(false);
    setBanner(null);
    setPasswordFeedback(null);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
  };

  // Filtered quotes
  const filteredQuotes = useMemo(() => {
    const q = quoteSearch.trim().toLowerCase();
    return quotes.filter((item) => {
      if (quoteStatusFilter !== 'all' && item.status !== quoteStatusFilter) return false;
      if (quoteAgencyFilter !== 'all' && item.agencyId !== quoteAgencyFilter) return false;
      if (quoteProfileFilter !== 'all' && item.clientType !== quoteProfileFilter) return false;
      if (!q) return true;
      const haystack = [
        item.refCode,
        item.contactName,
        item.company,
        item.email,
        item.phone,
        item.agencyCity,
        item.sector,
        item.services.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [quotes, quoteSearch, quoteStatusFilter, quoteAgencyFilter, quoteProfileFilter]);

  // Real metrics derived exclusively from loaded records
  const stats = useMemo(() => {
    const total = quotes.length;
    const newCount = quotes.filter((q) => q.status === 'new').length;
    const inProgressCount = quotes.filter((q) => q.status === 'in_progress').length;
    const quotedCount = quotes.filter((q) => q.status === 'quoted').length;
    const closedCount = quotes.filter((q) => q.status === 'closed').length;
    const activeMembers = team.filter((m) => m.isActive !== false).length;
    const byAgency = AGENCIES.map((agency) => ({
      ...agency,
      count: quotes.filter((q) => q.agencyId === agency.id).length,
    }));
    return {
      total,
      newCount,
      inProgressCount,
      quotedCount,
      closedCount,
      activeMembers,
      byAgency,
    };
  }, [quotes, team]);

  // Filtered team
  const filteredTeam = useMemo(() => {
    const q = teamSearch.trim().toLowerCase();
    return team.filter((m) => {
      if (teamCityFilter !== 'all' && m.city !== teamCityFilter) return false;
      if (!q) return true;
      return `${m.name} ${m.role} ${m.city}`.toLowerCase().includes(q);
    });
  }, [team, teamSearch, teamCityFilter]);

  const handleSaveQuoteUpdate = async () => {
    if (!session || !selectedQuote || quoteSaving) return;
    setQuoteSaving(true);
    try {
      const updated = await updateAdminQuote(session, selectedQuote.id, {
        status: draftStatus,
        internalNotes: draftNotes,
      });
      setQuotes((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
      showNotice('success', `Demande ${updated.refCode} mise à jour.`);
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Échec de la mise à jour.'
      );
    } finally {
      setQuoteSaving(false);
    }
  };

  const handleDeleteQuote = async (id: string) => {
    if (!session) return;
    try {
      await deleteAdminQuote(session, id);
      setQuotes((prev) => prev.filter((q) => q.id !== id));
      if (selectedQuoteId === id) setSelectedQuoteId(null);
      setConfirmDeleteQuoteId(null);
      showNotice('success', 'Demande supprimée.');
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Suppression impossible.'
      );
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Référence',
      'Date',
      'Statut',
      'Profil',
      'Agence',
      'Entreprise',
      'Contact',
      'E-mail',
      'Téléphone',
      'Secteur',
      'Volume',
      'Prestations',
      'Précisions',
      'Notes internes',
    ];
    const rows = filteredQuotes.map((q) => [
      q.refCode,
      formatDateTime(q.createdAt),
      STATUS_META[q.status].label,
      q.clientType === 'individual' ? 'Particulier' : 'Entreprise',
      q.agencyCity,
      q.company,
      q.contactName,
      q.email,
      q.phone,
      q.sector,
      q.volume,
      q.services.join(' | '),
      q.details,
      q.internalNotes,
    ]);
    const csvContent = [headers, ...rows]
      .map((line) => line.map(csvCell).join(';'))
      .join('\r\n');

    const blob = new Blob([`\uFEFF${csvContent}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cahmac-devis-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyQuoteSummary = async (q: QuoteRecord) => {
    try {
      await navigator.clipboard.writeText(buildQuoteSummaryText(q));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      showNotice('error', 'Copie impossible dans ce navigateur.');
    }
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(schemaSql);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      showNotice('error', 'Impossible de copier le script SQL.');
    }
  };

  // Team mutations
  const openNewMemberModal = () => {
    setIsNewMember(true);
    setMemberFormError(null);
    setEditingMember({
      id: '',
      name: '',
      role: '',
      roleEn: '',
      city: 'Libreville',
      image: '',
      isActive: true,
    });
  };

  const openEditMemberModal = (member: AdminTeamMember) => {
    setIsNewMember(false);
    setMemberFormError(null);
    setEditingMember({ ...member });
  };

  const handleSubmitMemberForm = (e: FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    const trimmedName = editingMember.name.trim();
    const trimmedRole = editingMember.role.trim();
    const trimmedImage = editingMember.image.trim();

    if (!trimmedName || !trimmedRole) {
      setMemberFormError('Le nom et le poste sont obligatoires.');
      return;
    }
    if (!isSafeImageUrl(trimmedImage)) {
      setMemberFormError(
        'Le chemin de la photo doit être relatif (ex. /assets/...) ou commencer par https://.'
      );
      return;
    }

    if (isNewMember) {
      let nextId = slugifyId(trimmedName);
      if (team.some((m) => m.id === nextId)) {
        nextId = `${nextId}-${Date.now().toString().slice(-4)}`;
      }
      setTeam((prev) => [
        ...prev,
        {
          id: nextId,
          name: trimmedName,
          role: trimmedRole,
          roleEn: editingMember.roleEn?.trim() || trimmedRole,
          city: editingMember.city,
          image: trimmedImage,
          isActive: editingMember.isActive !== false,
        },
      ]);
    } else {
      setTeam((prev) =>
        prev.map((m) =>
          m.id === editingMember.id
            ? {
                ...m,
                name: trimmedName,
                role: trimmedRole,
                roleEn: editingMember.roleEn?.trim() || trimmedRole,
                city: editingMember.city,
                image: trimmedImage,
                isActive: editingMember.isActive !== false,
              }
            : m
        )
      );
    }

    setTeamDirty(true);
    setEditingMember(null);
  };

  const handleToggleMemberActive = (id: string) => {
    setTeam((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isActive: m.isActive === false } : m))
    );
    setTeamDirty(true);
  };

  const handleMoveMember = (id: string, direction: -1 | 1) => {
    setTeam((prev) => {
      const idx = prev.findIndex((m) => m.id === id);
      const target = idx + direction;
      if (idx < 0 || target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
    setTeamDirty(true);
  };

  const handleDeleteMember = (id: string) => {
    setTeam((prev) => prev.filter((m) => m.id !== id));
    setConfirmDeleteMemberId(null);
    setTeamDirty(true);
  };

  const handleSaveTeamChanges = async () => {
    if (!session || teamSaving) return;
    setTeamSaving(true);
    try {
      const saved = await saveAdminTeam(session, team);
      setTeam(saved);
      setTeamDirty(false);
      showNotice('success', 'Équipe enregistrée et synchronisée avec le site public.');
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error ? err.message : 'Impossible d’enregistrer l’équipe.'
      );
    } finally {
      setTeamSaving(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!session || passwordSaving) return;
    setPasswordFeedback(null);

    if (!currentPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'Veuillez saisir votre mot de passe actuel.',
      });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordFeedback({
        type: 'error',
        text: 'Le nouveau mot de passe doit contenir au moins 8 caractères.',
      });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'Les nouveaux mots de passe ne correspondent pas.',
      });
      return;
    }

    setPasswordSaving(true);
    try {
      await changeServerAdminPassword(session, currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPasswordFeedback({
        type: 'success',
        text: 'Mot de passe administrateur mis à jour avec succès.',
      });
    } catch (err) {
      setPasswordFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Impossible de modifier le mot de passe.',
      });
    } finally {
      setPasswordSaving(false);
    }
  };

  if (statusLoading) {
    return (
      <div className="min-h-screen bg-[#F2F6F4] dark:bg-[#0D1411] text-black dark:text-[#F3F7F4] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-black/75 dark:text-[#A2B3AA]">
          <RefreshCw className="w-4 h-4 animate-spin text-[#047857] dark:text-[#10B981]" />
          <span>Vérification de l’espace d’administration...</span>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <AdminLoginView
        status={status}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onAuthenticated={handleAuthenticated}
        onBackToSite={onBackToSite}
      />
    );
  }

  const navItems: {
    id: AdminSection;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'Vue d’ensemble', icon: LayoutDashboard },
    {
      id: 'quotes',
      label: 'Demandes de devis',
      icon: FileText,
      badge: stats.newCount > 0 ? stats.newCount : undefined,
    },
    { id: 'team', label: 'Équipe', icon: Users },
    { id: 'supabase', label: 'Connexion Supabase', icon: Database },
    { id: 'security', label: 'Sécurité & Accès', icon: ShieldCheck },
  ];

  const sectionTitles: Record<AdminSection, string> = {
    overview: 'Vue d’ensemble',
    quotes: 'Demandes de devis',
    team: 'Gestion de l’équipe',
    supabase: 'Connexion Supabase',
    security: 'Sécurité & Accès',
  };

  const openQuoteFromAnywhere = (quoteId: string) => {
    setSection('quotes');
    setSelectedQuoteId(quoteId);
  };

  return (
    <div className="min-h-screen bg-[#F2F6F4] dark:bg-[#0D1411] text-black dark:text-[#F3F7F4] flex transition-colors duration-300">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/45 lg:hidden"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[260px] bg-white dark:bg-[#121C17] border-r border-[#0C1912]/10 dark:border-white/10 flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static lg:z-auto ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#0C1912]/10 dark:border-white/10 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={BRAND_INFO.logoUrl}
              alt="Logo CAHMAC"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-contain bg-white dark:bg-[#203028] border border-[#0C1912]/12 dark:border-white/15 shrink-0"
            />
            <div className="min-w-0 leading-tight">
              <div className="font-display font-bold text-sm uppercase italic tracking-tight text-black dark:text-[#F3F7F4] truncate">
                CAHMAC
              </div>
              <div className="text-[11px] font-medium text-[#047857] dark:text-[#10B981] truncate">
                Back-Office Admin
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Fermer le menu"
            className="lg:hidden p-1.5 rounded-md text-black/60 dark:text-[#A2B3AA] hover:text-black dark:hover:text-[#F3F7F4] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Navigation administration">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  setMobileMenuOpen(false);
                }}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#10B981]'
                    : 'text-black/75 dark:text-[#A2B3AA] hover:bg-[#F2F6F4] dark:hover:bg-white/5 hover:text-black dark:hover:text-[#F3F7F4]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="px-1.5 py-0.5 rounded bg-[#059669] dark:bg-[#10B981] text-white dark:text-[#06110B] font-mono text-[11px] font-semibold tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-[#0C1912]/10 dark:border-white/10 space-y-1.5 shrink-0">
          <div className="px-3 py-2 rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/8 dark:border-white/8">
            <div className="text-xs font-semibold text-black dark:text-[#F3F7F4] truncate">
              {session.email}
            </div>
            <div className="mt-0.5 text-[11px] text-black/60 dark:text-[#A2B3AA] flex items-center gap-1.5">
              <Database className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>
                {session.backend === 'supabase' ? 'Supabase Auth' : 'Serveur sécurisé'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToSite}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-black/75 dark:text-[#A2B3AA] hover:bg-[#F2F6F4] dark:hover:bg-white/5 hover:text-black dark:hover:text-[#F3F7F4] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Voir le site public</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-[#991B1B] dark:text-[#FCA5A5] hover:bg-[#FEE2E2]/60 dark:hover:bg-[#DC2626]/15 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 bg-white/95 dark:bg-[#121C17]/95 backdrop-blur border-b border-[#0C1912]/10 dark:border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Ouvrir le menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#0C1912]/12 dark:border-white/12 text-black dark:text-[#F3F7F4] cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
            <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-black dark:text-[#F3F7F4] truncate">
              {sectionTitles[section]}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void loadWorkspaceData(session)}
              disabled={dataLoading}
              aria-label="Actualiser les données"
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border border-[#0C1912]/12 dark:border-white/12 bg-[#F7FAF8] dark:bg-[#18241E] hover:border-[#059669] dark:hover:border-[#10B981] text-xs font-medium text-black dark:text-[#F3F7F4] transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${dataLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Actualiser</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Basculer le thème"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#0C1912]/12 dark:border-white/12 bg-[#F7FAF8] dark:bg-[#18241E] hover:border-[#059669] dark:hover:border-[#10B981] text-black dark:text-[#F3F7F4] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        {/* Feedback Banner */}
        {banner && (
          <div className="px-4 sm:px-8 pt-4">
            <div
              role="status"
              className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border text-sm font-medium ${
                banner.type === 'success'
                  ? 'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#059669]/30 text-[#065F46] dark:text-[#A7F3D0]'
                  : 'bg-[#FEE2E2]/80 dark:bg-[#DC2626]/15 border-[#DC2626]/30 text-[#991B1B] dark:text-[#FCA5A5]'
              }`}
            >
              <span className="flex items-center gap-2">
                {banner.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{banner.text}</span>
              </span>
              <button
                type="button"
                onClick={() => setBanner(null)}
                aria-label="Fermer le message"
                className="p-1 cursor-pointer opacity-75 hover:opacity-100"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Active View */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1400px] w-full mx-auto">
          {section === 'overview' && (
            <div className="space-y-6">
              {/* 4 Real KPI Tiles */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/10 dark:border-white/10">
                  <div className="text-xs font-medium text-black/65 dark:text-[#A2B3AA]">
                    Demandes reçues
                  </div>
                  <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-black dark:text-[#F3F7F4]">
                    {stats.total}
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/10 dark:border-white/10">
                  <div className="text-xs font-medium text-black/65 dark:text-[#A2B3AA]">
                    Nouvelles à traiter
                  </div>
                  <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#B45309] dark:text-[#FCD34D]">
                    {stats.newCount}
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/10 dark:border-white/10">
                  <div className="text-xs font-medium text-black/65 dark:text-[#A2B3AA]">
                    Devis envoyés
                  </div>
                  <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#047857] dark:text-[#10B981]">
                    {stats.quotedCount}
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/10 dark:border-white/10">
                  <div className="text-xs font-medium text-black/65 dark:text-[#A2B3AA]">
                    Membres actifs
                  </div>
                  <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-black dark:text-[#F3F7F4]">
                    {stats.activeMembers}
                  </div>
                </div>
              </div>

              {/* Recent quotes + Breakdown by agency */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <section className="lg:col-span-8 rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/10 dark:border-white/10 overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#0C1912]/10 dark:border-white/10 flex items-center justify-between gap-3">
                    <h2 className="font-display font-semibold text-base text-black dark:text-[#F3F7F4]">
                      Dernières demandes de devis
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSection('quotes')}
                      className="text-xs font-semibold text-[#047857] dark:text-[#10B981] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Tout afficher
                    </button>
                  </div>

                  {quotes.length === 0 ? (
                    <div className="px-6 py-14 text-center">
                      <Inbox
                        className="w-8 h-8 mx-auto text-black/30 dark:text-white/25 mb-3"
                        aria-hidden="true"
                      />
                      <p className="text-sm font-medium text-black dark:text-[#F3F7F4]">
                        Aucune demande enregistrée pour le moment
                      </p>
                      <p className="mt-1 text-xs text-black/60 dark:text-[#A2B3AA]">
                        Les nouvelles demandes envoyées depuis le formulaire du site apparaîtront
                        automatiquement ici.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#0C1912]/8 dark:divide-white/8">
                      {quotes.slice(0, 6).map((q) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => openQuoteFromAnywhere(q.id)}
                          className="w-full px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left hover:bg-[#F7FAF8] dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-xs font-semibold text-[#047857] dark:text-[#10B981] tabular-nums">
                                {q.refCode}
                              </span>
                              <span className="text-sm font-semibold text-black dark:text-[#F3F7F4] truncate">
                                {q.company || q.contactName}
                              </span>
                            </div>
                            <div className="mt-0.5 text-xs text-black/65 dark:text-[#A2B3AA] truncate">
                              {q.agencyCity} · {q.contactName} · {formatShortDate(q.createdAt)}
                            </div>
                          </div>
                          <StatusBadge status={q.status} />
                        </button>
                      ))}
                    </div>
                  )}
                </section>

                <section className="lg:col-span-4 rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/10 dark:border-white/10 p-5 space-y-5">
                  <div>
                    <h2 className="font-display font-semibold text-base text-black dark:text-[#F3F7F4]">
                      Répartition par agence
                    </h2>
                    <p className="mt-0.5 text-xs text-black/60 dark:text-[#A2B3AA]">
                      Basé sur les demandes enregistrées.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {stats.byAgency.map((row) => {
                      const pct =
                        stats.total > 0 ? Math.round((row.count / stats.total) * 100) : 0;
                      return (
                        <div key={row.id} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-medium">
                            <span className="flex items-center gap-1.5 text-black dark:text-[#DDE7E1]">
                              <MapPin
                                className="w-3.5 h-3.5 text-[#047857] dark:text-[#10B981]"
                                aria-hidden="true"
                              />
                              <span>{row.city}</span>
                            </span>
                            <span className="font-mono tabular-nums text-black/70 dark:text-[#A2B3AA]">
                              {row.count}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#EDF3EF] dark:bg-[#1D2C24] overflow-hidden">
                            <div
                              style={{ width: `${pct}%` }}
                              className="h-full rounded-full bg-[#059669] dark:bg-[#10B981] transition-all duration-300"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-4 border-t border-[#0C1912]/10 dark:border-white/10 flex items-center justify-between text-xs">
                    <span className="text-black/65 dark:text-[#A2B3AA]">Base active</span>
                    <button
                      type="button"
                      onClick={() => setSection('supabase')}
                      className="font-semibold text-[#047857] dark:text-[#10B981] hover:underline cursor-pointer"
                    >
                      {session.backend === 'supabase' ? 'Supabase' : 'Serveur local'}
                    </button>
                  </div>
                </section>
              </div>
            </div>
          )}

          {section === 'quotes' && (
            <div className="space-y-4">
              {/* Filter Toolbar */}
              <div className="p-4 rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/10 dark:border-white/10 space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center gap-3">
                  <div className="relative flex-1 min-w-0">
                    <Search
                      className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-black/45 dark:text-[#6E8177]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={quoteSearch}
                      onChange={(e) => setQuoteSearch(e.target.value)}
                      placeholder="Rechercher (référence, contact, société, e-mail, service...)"
                      className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/12 dark:border-white/12 text-black dark:text-[#F3F7F4] placeholder:text-black/45 dark:placeholder:text-[#6E8177] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981] min-h-[40px]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Filtrer par agence"
                      value={quoteAgencyFilter}
                      onChange={(e) => setQuoteAgencyFilter(e.target.value as 'all' | AgencyId)}
                      className="px-3 py-2 text-sm rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/12 dark:border-white/12 text-black dark:text-[#F3F7F4] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981] min-h-[40px]"
                    >
                      <option value="all">Toutes les agences</option>
                      {AGENCIES.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.city}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Filtrer par profil"
                      value={quoteProfileFilter}
                      onChange={(e) =>
                        setQuoteProfileFilter(
                          e.target.value as 'all' | 'company' | 'individual'
                        )
                      }
                      className="px-3 py-2 text-sm rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/12 dark:border-white/12 text-black dark:text-[#F3F7F4] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981] min-h-[40px]"
                    >
                      <option value="all">Tous les profils</option>
                      <option value="company">Entreprise</option>
                      <option value="individual">Particulier</option>
                    </select>

                    <button
                      type="button"
                      onClick={handleExportCsv}
                      disabled={filteredQuotes.length === 0}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#0C1912]/15 dark:border-white/15 bg-[#F7FAF8] dark:bg-[#18241E] hover:border-[#059669] dark:hover:border-[#10B981] disabled:opacity-50 text-sm font-medium text-black dark:text-[#F3F7F4] transition-colors cursor-pointer min-h-[40px]"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Exporter CSV</span>
                    </button>
                  </div>
                </div>

                {/* Status Filter Tabs */}
                <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#0C1912]/8 dark:border-white/8">
                  {(
                    [
                      { id: 'all', label: 'Toutes', count: stats.total },
                      { id: 'new', label: 'Nouvelle', count: stats.newCount },
                      { id: 'in_progress', label: 'En cours', count: stats.inProgressCount },
                      { id: 'quoted', label: 'Devis envoyé', count: stats.quotedCount },
                      { id: 'closed', label: 'Traitée', count: stats.closedCount },
                    ] as const
                  ).map((tab) => {
                    const active = quoteStatusFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setQuoteStatusFilter(tab.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#059669] dark:bg-[#10B981] text-white dark:text-[#06110B]'
                            : 'bg-[#F2F6F4] dark:bg-[#18241E] text-black/75 dark:text-[#A2B3AA] hover:text-black dark:hover:text-[#F3F7F4]'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span className="font-mono tabular-nums opacity-85">{tab.count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quotes Table */}
              <div className="rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/10 dark:border-white/10 overflow-hidden">
                {filteredQuotes.length === 0 ? (
                  <div className="px-6 py-16 text-center">
                    <Inbox
                      className="w-8 h-8 mx-auto text-black/30 dark:text-white/25 mb-3"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-medium text-black dark:text-[#F3F7F4]">
                      Aucune demande ne correspond aux filtres sélectionnés
                    </p>
                    <p className="mt-1 text-xs text-black/60 dark:text-[#A2B3AA]">
                      {quotes.length === 0
                        ? 'Dès qu’un visiteur envoie le formulaire de devis, la demande s’affiche ici.'
                        : 'Essayez de modifier votre recherche ou vos filtres de statut.'}
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#0C1912]/10 dark:border-white/10 bg-[#F7FAF8] dark:bg-[#18241E] text-xs font-semibold text-black/70 dark:text-[#A2B3AA]">
                          <th className="py-3 px-4 whitespace-nowrap">Référence</th>
                          <th className="py-3 px-4">Demandeur</th>
                          <th className="py-3 px-4 whitespace-nowrap">Agence</th>
                          <th className="py-3 px-4 hidden md:table-cell">Prestations</th>
                          <th className="py-3 px-4 whitespace-nowrap">Statut</th>
                          <th className="py-3 px-4 whitespace-nowrap text-right">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#0C1912]/8 dark:divide-white/8">
                        {filteredQuotes.map((q) => (
                          <tr
                            key={q.id}
                            onClick={() => setSelectedQuoteId(q.id)}
                            className="hover:bg-[#F7FAF8] dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                          >
                            <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#047857] dark:text-[#10B981] tabular-nums whitespace-nowrap">
                              {q.refCode}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-black dark:text-[#F3F7F4]">
                                {q.company || q.contactName}
                              </div>
                              <div className="text-xs text-black/65 dark:text-[#A2B3AA] flex items-center gap-1.5 mt-0.5">
                                {q.clientType === 'company' ? (
                                  <Building2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                                ) : (
                                  <User className="w-3 h-3 shrink-0" aria-hidden="true" />
                                )}
                                <span className="truncate">
                                  {q.contactName} · {q.email}
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap text-black/80 dark:text-[#DDE7E1]">
                              {q.agencyCity}
                            </td>
                            <td className="py-3.5 px-4 hidden md:table-cell text-xs text-black/75 dark:text-[#A2B3AA] max-w-[260px] truncate">
                              {q.services.join(', ') || '—'}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <StatusBadge status={q.status} />
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap text-right font-mono text-xs tabular-nums text-black/65 dark:text-[#A2B3AA]">
                              {formatShortDate(q.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {section === 'team' && (
            <div className="space-y-4">
              {/* Team Header Toolbar */}
              <div className="p-4 rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/10 dark:border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 min-w-0">
                  <div className="relative flex-1 min-w-0 max-w-md">
                    <Search
                      className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-black/45 dark:text-[#6E8177]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={teamSearch}
                      onChange={(e) => setTeamSearch(e.target.value)}
                      placeholder="Rechercher un membre..."
                      className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/12 dark:border-white/12 text-black dark:text-[#F3F7F4] placeholder:text-black/45 dark:placeholder:text-[#6E8177] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981] min-h-[40px]"
                    />
                  </div>

                  <select
                    aria-label="Filtrer par ville"
                    value={teamCityFilter}
                    onChange={(e) => setTeamCityFilter(e.target.value as 'all' | TeamCity)}
                    className="px-3 py-2 text-sm rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/12 dark:border-white/12 text-black dark:text-[#F3F7F4] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981] min-h-[40px]"
                  >
                    <option value="all">Toutes les villes</option>
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={openNewMemberModal}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#0C1912]/15 dark:border-white/15 bg-[#F7FAF8] dark:bg-[#18241E] hover:border-[#059669] dark:hover:border-[#10B981] text-sm font-medium text-black dark:text-[#F3F7F4] transition-colors cursor-pointer min-h-[40px]"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Ajouter un membre</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveTeamChanges}
                    disabled={!teamDirty || teamSaving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#34D399] disabled:opacity-50 text-white dark:text-[#06110B] text-sm font-semibold transition-colors cursor-pointer min-h-[40px]"
                  >
                    <Save className="w-4 h-4" aria-hidden="true" />
                    <span>{teamSaving ? 'Enregistrement...' : 'Enregistrer'}</span>
                  </button>
                </div>
              </div>

              {teamDirty && (
                <div className="px-4 py-2.5 rounded-lg bg-[#FEF3C7]/70 dark:bg-[#F59E0B]/10 border border-[#D97706]/30 text-xs font-medium text-[#92400E] dark:text-[#FCD34D]">
                  Modifications non enregistrées. Cliquez sur « Enregistrer » pour mettre à jour le
                  site public.
                </div>
              )}

              {/* Team Members List */}
              <div className="rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/10 dark:border-white/10 divide-y divide-[#0C1912]/8 dark:divide-white/8 overflow-hidden">
                {filteredTeam.length === 0 ? (
                  <div className="px-6 py-14 text-center text-sm text-black/65 dark:text-[#A2B3AA]">
                    Aucun membre trouvé pour ce filtre.
                  </div>
                ) : (
                  filteredTeam.map((member) => {
                    const isActive = member.isActive !== false;
                    const globalIndex = team.findIndex((m) => m.id === member.id);
                    const isConfirmingDelete = confirmDeleteMemberId === member.id;
                    return (
                      <div
                        key={member.id}
                        className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                          isActive ? '' : 'opacity-60'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#EDF3EF] dark:bg-[#1A2821] border border-[#0C1912]/10 dark:border-white/10 shrink-0">
                            {member.image ? (
                              <ResilientImage
                                src={member.image}
                                alt={member.name}
                                className={`w-full h-full ${getRealImageObjectClass(member.image)}`}
                                fallbackLabel={member.name}
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-black/40 dark:text-white/30">
                                <User className="w-5 h-5" aria-hidden="true" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-sm text-black dark:text-[#F3F7F4]">
                                {member.name}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                                  isActive
                                    ? 'bg-[#ECFDF5] text-[#065F46] border-[#059669]/25 dark:bg-[#10B981]/15 dark:text-[#6EE7B7] dark:border-[#10B981]/25'
                                    : 'bg-[#EDF3EF] text-black/65 border-[#0C1912]/10 dark:bg-white/10 dark:text-[#A2B3AA] dark:border-white/10'
                                }`}
                              >
                                {isActive ? 'Visible' : 'Masqué'}
                              </span>
                            </div>
                            <div className="text-xs text-black/70 dark:text-[#A2B3AA] truncate mt-0.5">
                              {member.role}
                            </div>
                            <div className="text-[11px] font-medium text-[#047857] dark:text-[#10B981] mt-0.5">
                              {member.city}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMoveMember(member.id, -1)}
                            disabled={globalIndex === 0}
                            aria-label="Monter"
                            className="p-2 rounded-lg border border-[#0C1912]/12 dark:border-white/12 text-black/70 dark:text-[#A2B3AA] hover:border-[#059669] disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveMember(member.id, 1)}
                            disabled={globalIndex === team.length - 1}
                            aria-label="Descendre"
                            className="p-2 rounded-lg border border-[#0C1912]/12 dark:border-white/12 text-black/70 dark:text-[#A2B3AA] hover:border-[#059669] disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleMemberActive(member.id)}
                            className="px-2.5 py-1.5 rounded-lg border border-[#0C1912]/12 dark:border-white/12 text-xs font-medium text-black dark:text-[#DDE7E1] hover:border-[#059669] cursor-pointer"
                          >
                            {isActive ? 'Masquer' : 'Afficher'}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditMemberModal(member)}
                            aria-label={`Modifier ${member.name}`}
                            className="p-2 rounded-lg border border-[#0C1912]/12 dark:border-white/12 text-black dark:text-[#DDE7E1] hover:border-[#059669] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>

                          {isConfirmingDelete ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDeleteMember(member.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#DC2626] text-white text-xs font-semibold cursor-pointer"
                              >
                                Confirmer
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteMemberId(null)}
                                className="px-2 py-1.5 rounded-lg border border-[#0C1912]/12 dark:border-white/12 text-xs cursor-pointer"
                              >
                                Annuler
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteMemberId(member.id)}
                              aria-label={`Supprimer ${member.name}`}
                              className="p-2 rounded-lg border border-[#0C1912]/12 dark:border-white/12 text-[#991B1B] dark:text-[#FCA5A5] hover:bg-[#FEE2E2]/60 dark:hover:bg-[#DC2626]/15 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {section === 'supabase' && (
            <div className="space-y-6 max-w-4xl">
              <div className="p-6 rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/10 dark:border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-black dark:text-[#F3F7F4]">
                      État de la connexion base de données
                    </h2>
                    <p className="mt-1 text-sm text-black/70 dark:text-[#A2B3AA]">
                      Le back-office bascule automatiquement vers Supabase Auth et PostgreSQL dès
                      que les variables d’environnement sont configurées sur Vercel.
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold ${
                      session.backend === 'supabase'
                        ? 'bg-[#ECFDF5] text-[#065F46] border-[#059669]/30 dark:bg-[#10B981]/15 dark:text-[#6EE7B7] dark:border-[#10B981]/30'
                        : 'bg-[#FEF3C7] text-[#92400E] border-[#D97706]/30 dark:bg-[#F59E0B]/15 dark:text-[#FCD34D] dark:border-[#F59E0B]/30'
                    }`}
                  >
                    <Database className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {session.backend === 'supabase'
                        ? 'Connecté à Supabase'
                        : 'Mode serveur local actif'}
                    </span>
                  </span>
                </div>

                <div className="pt-4 border-t border-[#0C1912]/10 dark:border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold uppercase tracking-wider text-black/55 dark:text-[#A2B3AA]">
                      Variables à définir sur Vercel
                    </div>
                    <ul className="space-y-1 font-mono text-xs text-black dark:text-[#DDE7E1]">
                      <li className="px-3 py-2 rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/8 dark:border-white/8">
                        VITE_SUPABASE_URL
                      </li>
                      <li className="px-3 py-2 rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/8 dark:border-white/8">
                        VITE_SUPABASE_ANON_KEY
                      </li>
                    </ul>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold uppercase tracking-wider text-black/55 dark:text-[#A2B3AA]">
                      Étapes d’activation
                    </div>
                    <ol className="space-y-1.5 text-xs text-black/80 dark:text-[#C7D3CC] list-decimal list-inside leading-relaxed">
                      <li>Créez un projet Supabase et ouvrez le SQL Editor.</li>
                      <li>Exécutez le schéma SQL ci-dessous (tables + règles RLS).</li>
                      <li>Ajoutez votre compte dans Authentication &gt; Users.</li>
                      <li>Insérez cet utilisateur dans <code className="font-mono">public.admin_users</code>.</li>
                      <li>Ajoutez les 2 variables sur Vercel puis redéployez.</li>
                    </ol>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/10 dark:border-white/10 overflow-hidden">
                <div className="px-5 py-3.5 border-b border-[#0C1912]/10 dark:border-white/10 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-mono text-xs font-semibold text-black dark:text-[#F3F7F4]">
                      supabase/schema.sql
                    </h3>
                    <p className="text-xs text-black/60 dark:text-[#A2B3AA]">
                      Crée les tables admin_users, quote_requests et team_members avec Row Level
                      Security.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0C1912]/15 dark:border-white/15 bg-[#F7FAF8] dark:bg-[#18241E] hover:border-[#059669] text-xs font-semibold text-black dark:text-[#F3F7F4] cursor-pointer shrink-0"
                  >
                    {copiedSql ? (
                      <>
                        <Check
                          className="w-3.5 h-3.5 text-[#047857] dark:text-[#10B981]"
                          aria-hidden="true"
                        />
                        <span>Copié</span>
                      </>
                    ) : (
                      <>
                        <ClipboardCopy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copier le SQL</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-4 text-[11px] sm:text-xs font-mono text-black/85 dark:text-[#DDE7E1] bg-[#F7FAF8] dark:bg-[#0D1411] overflow-x-auto max-h-[420px] leading-relaxed">
                  {schemaSql}
                </pre>
              </div>
            </div>
          )}

          {section === 'security' && (
            <div className="space-y-6 max-w-2xl">
              <div className="p-6 rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/10 dark:border-white/10 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-black dark:text-[#F3F7F4]">
                      Session administrateur active
                    </h2>
                    <p className="mt-1 text-sm text-black/70 dark:text-[#A2B3AA]">
                      Votre jeton de session reste uniquement en mémoire vive (jamais stocké dans le
                      navigateur) et cette route est exclue des moteurs de recherche.
                    </p>
                  </div>
                  <ShieldCheck
                    className="w-5 h-5 text-[#047857] dark:text-[#10B981] shrink-0"
                    aria-hidden="true"
                  />
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#0C1912]/10 dark:border-white/10 text-sm">
                  <div className="p-3.5 rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/8 dark:border-white/8">
                    <dt className="text-xs text-black/60 dark:text-[#A2B3AA]">Compte</dt>
                    <dd className="mt-0.5 font-medium text-black dark:text-[#F3F7F4] break-all">
                      {session.email}
                    </dd>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/8 dark:border-white/8">
                    <dt className="text-xs text-black/60 dark:text-[#A2B3AA]">
                      Méthode d’authentification
                    </dt>
                    <dd className="mt-0.5 font-medium text-black dark:text-[#F3F7F4]">
                      {session.backend === 'supabase'
                        ? 'Supabase Auth + RLS'
                        : 'Serveur Node (scrypt + HMAC)'}
                    </dd>
                  </div>
                </dl>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DC2626]/35 bg-[#FEE2E2]/40 dark:bg-[#DC2626]/10 hover:bg-[#FEE2E2]/80 dark:hover:bg-[#DC2626]/20 text-sm font-semibold text-[#991B1B] dark:text-[#FCA5A5] transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>Se déconnecter</span>
                  </button>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/10 dark:border-white/10 space-y-4">
                <h2 className="font-display text-lg font-bold text-black dark:text-[#F3F7F4]">
                  Modifier le mot de passe
                </h2>

                {session.backend === 'supabase' ? (
                  <p className="text-sm text-black/75 dark:text-[#A2B3AA]">
                    Vos identifiants sont gérés par Supabase Auth. Modifiez ou réinitialisez votre
                    mot de passe directement depuis votre tableau de bord Supabase.
                  </p>
                ) : status.envManaged ? (
                  <p className="text-sm text-black/75 dark:text-[#A2B3AA]">
                    Ce compte est actuellement piloté par la variable d’environnement serveur{' '}
                    <code className="font-mono text-xs">ADMIN_PASSWORD</code>. Mettez-la à jour
                    depuis les paramètres de votre hébergeur pour changer le mot de passe.
                  </p>
                ) : (
                  <form onSubmit={handleChangePassword} noValidate className="space-y-3.5">
                    <div>
                      <label
                        htmlFor="sec-current-password"
                        className="block text-xs font-medium text-black dark:text-[#DDE7E1] mb-1"
                      >
                        Mot de passe actuel
                      </label>
                      <input
                        id="sec-current-password"
                        type={showPasswords ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="sec-new-password"
                          className="block text-xs font-medium text-black dark:text-[#DDE7E1] mb-1"
                        >
                          Nouveau mot de passe
                        </label>
                        <input
                          id="sec-new-password"
                          type={showPasswords ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="sec-confirm-password"
                          className="block text-xs font-medium text-black dark:text-[#DDE7E1] mb-1"
                        >
                          Confirmer le mot de passe
                        </label>
                        <input
                          id="sec-confirm-password"
                          type={showPasswords ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981]"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowPasswords((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-black/65 dark:text-[#A2B3AA] hover:text-black dark:hover:text-[#F3F7F4] cursor-pointer"
                    >
                      {showPasswords ? (
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {showPasswords
                          ? 'Masquer les mots de passe'
                          : 'Afficher les mots de passe'}
                      </span>
                    </button>

                    {passwordFeedback && (
                      <div
                        role="alert"
                        className={`p-3 rounded-lg border text-xs font-medium ${
                          passwordFeedback.type === 'success'
                            ? 'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#059669]/30 text-[#065F46] dark:text-[#A7F3D0]'
                            : 'bg-[#FEE2E2]/70 dark:bg-[#DC2626]/15 border-[#DC2626]/30 text-[#991B1B] dark:text-[#FCA5A5]'
                        }`}
                      >
                        {passwordFeedback.text}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={passwordSaving}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#34D399] disabled:opacity-60 text-white dark:text-[#06110B] text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <Lock className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {passwordSaving ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
                      </span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Quote Detail Slide-Over Drawer */}
      {selectedQuote && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            aria-hidden="true"
            onClick={() => setSelectedQuoteId(null)}
            className="absolute inset-0 bg-black/45"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label={`Détail de la demande ${selectedQuote.refCode}`}
            className="relative w-full max-w-lg bg-white dark:bg-[#131D18] border-l border-[#0C1912]/12 dark:border-white/12 flex flex-col h-full overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#0C1912]/10 dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <div className="font-mono text-xs font-semibold text-[#047857] dark:text-[#10B981] tabular-nums">
                  {selectedQuote.refCode}
                </div>
                <h2 className="font-display text-lg font-bold text-black dark:text-[#F3F7F4] truncate">
                  {selectedQuote.company || selectedQuote.contactName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedQuoteId(null)}
                aria-label="Fermer le panneau"
                className="p-2 rounded-lg text-black/60 dark:text-[#A2B3AA] hover:text-black dark:hover:text-[#F3F7F4] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Quick Contact Actions */}
              <div className="flex flex-wrap gap-2">
                <a
                  href={`mailto:${encodeURIComponent(
                    selectedQuote.email
                  )}?subject=${encodeURIComponent(
                    `Suite à votre demande de devis ${selectedQuote.refCode} — CAHMAC ${selectedQuote.agencyCity}`
                  )}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#06110B] text-xs font-semibold"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Répondre par e-mail</span>
                </a>
                <a
                  href={`tel:${selectedQuote.phone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#0C1912]/15 dark:border-white/15 text-xs font-semibold text-black dark:text-[#F3F7F4] hover:border-[#059669]"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Appeler</span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopyQuoteSummary(selectedQuote)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#0C1912]/15 dark:border-white/15 text-xs font-semibold text-black dark:text-[#F3F7F4] hover:border-[#059669] cursor-pointer"
                >
                  {copiedSummary ? (
                    <Check
                      className="w-3.5 h-3.5 text-[#047857] dark:text-[#10B981]"
                      aria-hidden="true"
                    />
                  ) : (
                    <ClipboardCopy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedSummary ? 'Copié' : 'Copier'}</span>
                </button>
              </div>

              {/* Brief Metadata */}
              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/8 dark:border-white/8">
                  <dt className="text-black/60 dark:text-[#A2B3AA]">Profil</dt>
                  <dd className="mt-0.5 font-semibold text-black dark:text-[#F3F7F4]">
                    {selectedQuote.clientType === 'individual' ? 'Particulier' : 'Entreprise'}
                  </dd>
                </div>
                <div className="p-3 rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/8 dark:border-white/8">
                  <dt className="text-black/60 dark:text-[#A2B3AA]">Agence</dt>
                  <dd className="mt-0.5 font-semibold text-black dark:text-[#F3F7F4]">
                    {selectedQuote.agencyCity}
                  </dd>
                </div>
                <div className="p-3 rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/8 dark:border-white/8">
                  <dt className="text-black/60 dark:text-[#A2B3AA]">Contact</dt>
                  <dd className="mt-0.5 font-semibold text-black dark:text-[#F3F7F4]">
                    {selectedQuote.contactName}
                  </dd>
                </div>
                <div className="p-3 rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/8 dark:border-white/8">
                  <dt className="text-black/60 dark:text-[#A2B3AA]">Téléphone</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-black dark:text-[#F3F7F4] tabular-nums">
                    {selectedQuote.phone}
                  </dd>
                </div>
                <div className="col-span-2 p-3 rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/8 dark:border-white/8">
                  <dt className="text-black/60 dark:text-[#A2B3AA]">E-mail</dt>
                  <dd className="mt-0.5 font-medium text-black dark:text-[#F3F7F4] break-all">
                    {selectedQuote.email}
                  </dd>
                </div>
                {selectedQuote.sector && (
                  <div className="p-3 rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/8 dark:border-white/8">
                    <dt className="text-black/60 dark:text-[#A2B3AA]">Secteur</dt>
                    <dd className="mt-0.5 font-medium text-black dark:text-[#F3F7F4]">
                      {selectedQuote.sector}
                    </dd>
                  </div>
                )}
                {selectedQuote.volume && (
                  <div className="p-3 rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/8 dark:border-white/8">
                    <dt className="text-black/60 dark:text-[#A2B3AA]">Volume</dt>
                    <dd className="mt-0.5 font-medium text-black dark:text-[#F3F7F4]">
                      {selectedQuote.volume}
                    </dd>
                  </div>
                )}
              </dl>

              {/* Services */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-black/55 dark:text-[#A2B3AA] mb-2">
                  Prestations demandées
                </h3>
                {selectedQuote.services.length === 0 ? (
                  <p className="text-xs text-black/60 dark:text-[#A2B3AA]">Non précisé</p>
                ) : (
                  <ul className="space-y-1.5">
                    {selectedQuote.services.map((srv, idx) => (
                      <li
                        key={`${srv}-${idx}`}
                        className="px-3 py-2 rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/8 dark:border-white/8 text-sm text-black dark:text-[#DDE7E1]"
                      >
                        {srv}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {selectedQuote.details && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-black/55 dark:text-[#A2B3AA] mb-2">
                    Précisions du client
                  </h3>
                  <p className="p-3.5 rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/8 dark:border-white/8 text-sm text-black/85 dark:text-[#DDE7E1] whitespace-pre-wrap leading-relaxed">
                    {selectedQuote.details}
                  </p>
                </div>
              )}

              {/* Internal Tracking */}
              <div className="pt-4 border-t border-[#0C1912]/10 dark:border-white/10 space-y-4">
                <div>
                  <label
                    htmlFor="drawer-status"
                    className="block text-xs font-semibold text-black dark:text-[#DDE7E1] mb-1.5"
                  >
                    Statut de traitement
                  </label>
                  <select
                    id="drawer-status"
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value as QuoteStatus)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981]"
                  >
                    <option value="new">Nouvelle</option>
                    <option value="in_progress">En cours</option>
                    <option value="quoted">Devis envoyé</option>
                    <option value="closed">Traitée</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="drawer-notes"
                    className="block text-xs font-semibold text-black dark:text-[#DDE7E1] mb-1.5"
                  >
                    Notes internes (non visibles par le client)
                  </label>
                  <textarea
                    id="drawer-notes"
                    rows={4}
                    value={draftNotes}
                    onChange={(e) => setDraftNotes(e.target.value)}
                    placeholder="Suivi commercial, référence de devis, date de relance..."
                    className="w-full px-3 py-2.5 text-sm rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] placeholder:text-black/45 dark:placeholder:text-[#6E8177] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981]"
                  />
                </div>

                <div className="text-[11px] text-black/55 dark:text-[#6E8177] font-mono tabular-nums">
                  Reçue le {formatDateTime(selectedQuote.createdAt)} · Mise à jour le{' '}
                  {formatDateTime(selectedQuote.updatedAt)}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#0C1912]/10 dark:border-white/10 flex items-center justify-between gap-3 shrink-0 bg-white dark:bg-[#131D18]">
              {confirmDeleteQuoteId === selectedQuote.id ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleDeleteQuote(selectedQuote.id)}
                    className="px-3 py-2 rounded-lg bg-[#DC2626] text-white text-xs font-semibold cursor-pointer"
                  >
                    Confirmer la suppression
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteQuoteId(null)}
                    className="px-2.5 py-2 rounded-lg border border-[#0C1912]/12 dark:border-white/12 text-xs cursor-pointer"
                  >
                    Annuler
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteQuoteId(selectedQuote.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#991B1B] dark:text-[#FCA5A5] hover:bg-[#FEE2E2]/60 dark:hover:bg-[#DC2626]/15 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Supprimer</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleSaveQuoteUpdate}
                disabled={quoteSaving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#34D399] disabled:opacity-60 text-white dark:text-[#06110B] text-sm font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>{quoteSaving ? 'Enregistrement...' : 'Enregistrer'}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Add / Edit Team Member Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            aria-hidden="true"
            onClick={() => setEditingMember(null)}
            className="absolute inset-0 bg-black/45"
          />
          <form
            role="dialog"
            aria-modal="true"
            aria-label={isNewMember ? 'Ajouter un membre' : 'Modifier un membre'}
            onSubmit={handleSubmitMemberForm}
            className="relative w-full max-w-md rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/12 dark:border-white/12 overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#0C1912]/10 dark:border-white/10 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-black dark:text-[#F3F7F4]">
                {isNewMember ? 'Nouveau membre' : 'Modifier le membre'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                aria-label="Fermer"
                className="p-1.5 rounded-lg text-black/60 dark:text-[#A2B3AA] hover:text-black dark:hover:text-[#F3F7F4] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="member-name"
                  className="block text-xs font-medium text-black dark:text-[#DDE7E1] mb-1"
                >
                  Nom et prénom (ex. NOM prénom)
                </label>
                <input
                  id="member-name"
                  type="text"
                  value={editingMember.name}
                  onChange={(e) =>
                    setEditingMember({ ...editingMember, name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div>
                <label
                  htmlFor="member-role"
                  className="block text-xs font-medium text-black dark:text-[#DDE7E1] mb-1"
                >
                  Poste (FR)
                </label>
                <input
                  id="member-role"
                  type="text"
                  value={editingMember.role}
                  onChange={(e) =>
                    setEditingMember({ ...editingMember, role: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div>
                <label
                  htmlFor="member-role-en"
                  className="block text-xs font-medium text-black dark:text-[#DDE7E1] mb-1"
                >
                  Poste (EN, optionnel)
                </label>
                <input
                  id="member-role-en"
                  type="text"
                  value={editingMember.roleEn || ''}
                  onChange={(e) =>
                    setEditingMember({ ...editingMember, roleEn: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div>
                <label
                  htmlFor="member-city"
                  className="block text-xs font-medium text-black dark:text-[#DDE7E1] mb-1"
                >
                  Agence
                </label>
                <select
                  id="member-city"
                  value={editingMember.city}
                  onChange={(e) =>
                    setEditingMember({
                      ...editingMember,
                      city: e.target.value as TeamCity,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] focus:outline-none focus:border-[#059669]"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="member-image"
                  className="block text-xs font-medium text-black dark:text-[#DDE7E1] mb-1"
                >
                  Chemin photo (relatif /assets/... ou https://)
                </label>
                <input
                  id="member-image"
                  type="text"
                  value={editingMember.image}
                  onChange={(e) =>
                    setEditingMember({ ...editingMember, image: e.target.value })
                  }
                  placeholder="/assets/aistudio/..."
                  className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg bg-[#F7FAF8] dark:bg-[#18241E] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] focus:outline-none focus:border-[#059669]"
                />
                {editingMember.image && isSafeImageUrl(editingMember.image) && (
                  <div className="mt-2 flex items-center gap-2 text-xs text-black/60 dark:text-[#A2B3AA]">
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    <span className="truncate">{editingMember.image}</span>
                  </div>
                )}
              </div>

              {memberFormError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-[#FEE2E2]/70 dark:bg-[#DC2626]/15 border border-[#DC2626]/30 text-xs font-medium text-[#991B1B] dark:text-[#FCA5A5]"
                >
                  {memberFormError}
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-[#0C1912]/10 dark:border-white/10 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="px-4 py-2 rounded-lg border border-[#0C1912]/15 dark:border-white/15 text-sm font-medium text-black dark:text-[#DDE7E1] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#06110B] text-sm font-semibold cursor-pointer"
              >
                {isNewMember ? 'Ajouter' : 'Appliquer'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
