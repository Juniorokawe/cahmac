import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Database,
  Eye,
  EyeOff,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { BRAND_INFO } from '../../data/cahmacData';
import { Theme } from '../../i18n/translations';
import { loginAdmin, setupFirstAdmin } from '../../services/adminApi';
import { AdminSession, AdminStatusInfo } from '../../types/admin';

interface AdminLoginViewProps {
  status: AdminStatusInfo;
  theme: Theme;
  onToggleTheme: () => void;
  onAuthenticated: (session: AdminSession) => void;
  onBackToSite: () => void;
}

export function AdminLoginView({
  status,
  theme,
  onToggleTheme,
  onAuthenticated,
  onBackToSite,
}: AdminLoginViewProps) {
  const isSetupMode = status.backend === 'server' && status.setupRequired;
  const isUnconfigured = status.backend === 'unconfigured';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isUnconfigured || submitting) return;

    setError(null);
    const trimmedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Veuillez saisir une adresse e-mail administrateur valide.');
      return;
    }

    if (isSetupMode) {
      if (password.length < 8) {
        setError('Le mot de passe doit contenir au moins 8 caractères.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Les deux mots de passe ne correspondent pas.');
        return;
      }
      setSubmitting(true);
      try {
        const session = await setupFirstAdmin(trimmedEmail, password);
        onAuthenticated(session);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Erreur lors de la création du compte administrateur.'
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password) {
      setError('Veuillez saisir votre mot de passe.');
      return;
    }

    setSubmitting(true);
    try {
      const backend = status.backend === 'supabase' ? 'supabase' : 'server';
      const session = await loginAdmin(backend, trimmedEmail, password);
      onAuthenticated(session);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Identifiants administrateur invalides.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F6F4] dark:bg-[#0D1411] text-black dark:text-[#F3F7F4] flex flex-col transition-colors duration-300">
      {/* Minimal top strip */}
      <header className="h-16 px-4 sm:px-8 flex items-center justify-between border-b border-[#0C1912]/10 dark:border-white/10">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-sm font-medium text-black/80 dark:text-[#A2B3AA] hover:text-[#047857] dark:hover:text-[#10B981] transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Retour au site public</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Basculer le thème"
          className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#0C1912]/12 dark:border-white/12 bg-white dark:bg-[#16221C] text-black dark:text-[#F3F7F4] hover:border-[#059669] dark:hover:border-[#10B981] transition-colors cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Moon className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </header>

      {/* Centered authentication panel */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-[440px]">
          <div className="flex flex-col items-center text-center mb-8">
            <img
              src={BRAND_INFO.logoUrl}
              alt="Logo CAHMAC"
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-contain bg-white dark:bg-[#203028] border border-[#0C1912]/12 dark:border-white/15 mb-4"
            />
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#047857] dark:text-[#10B981]">
              Espace réservé · Administration
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-black dark:text-[#F3F7F4]">
              <span className="uppercase italic">CAHMAC</span> Back-Office
            </h1>
            <p className="mt-2 text-sm text-black/75 dark:text-[#A2B3AA] max-w-sm">
              {isUnconfigured
                ? 'Connectez votre projet Supabase ou démarrez le serveur applicatif pour activer l’authentification administrateur.'
                : isSetupMode
                ? 'Première ouverture détectée : créez le compte administrateur principal pour verrouiller cet espace.'
                : 'Connectez-vous avec vos identifiants administrateur pour gérer les demandes de devis et l’équipe.'}
            </p>
          </div>

          <div className="p-6 sm:p-8 rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/12 dark:border-white/12">
            {isUnconfigured ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 rounded-lg bg-[#FEF3C7]/60 dark:bg-[#F59E0B]/10 border border-[#D97706]/30 text-sm text-[#92400E] dark:text-[#FCD34D]">
                  <Database className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-1">
                    <p className="font-semibold">Backend d’authentification non connecté</p>
                    <p className="leading-relaxed">
                      Sur Vercel, ajoutez les variables{' '}
                      <code className="font-mono text-xs">VITE_SUPABASE_URL</code> et{' '}
                      <code className="font-mono text-xs">VITE_SUPABASE_ANON_KEY</code> puis
                      exécutez le script SQL fourni dans{' '}
                      <code className="font-mono text-xs">supabase/schema.sql</code>.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onBackToSite}
                  className="w-full py-3 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#06110B] font-semibold text-sm transition-colors cursor-pointer"
                >
                  Retourner sur le site
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {isSetupMode && (
                  <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#ECFDF5] dark:bg-[#10B981]/10 border border-[#059669]/30 text-xs sm:text-sm text-[#065F46] dark:text-[#A7F3D0]">
                    <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Configuration unique : une fois créé, ce formulaire sera définitivement
                      verrouillé. Vous pourrez aussi définir{' '}
                      <code className="font-mono">ADMIN_PASSWORD</code> côté serveur.
                    </span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-sm font-medium text-black dark:text-[#DDE7E1] mb-1.5"
                  >
                    E-mail administrateur
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="managergeneral.cahmac@gmail.com"
                    className="w-full px-3.5 py-2.5 text-sm sm:text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] placeholder:text-black/45 dark:placeholder:text-[#9DB0A5] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981] min-h-[44px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-sm font-medium text-black dark:text-[#DDE7E1] mb-1.5"
                  >
                    {isSetupMode ? 'Créer un mot de passe (min. 8 caractères)' : 'Mot de passe'}
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="••••••••••••"
                      className="w-full pl-3.5 pr-11 py-2.5 text-sm sm:text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] placeholder:text-black/45 dark:placeholder:text-[#9DB0A5] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981] min-h-[44px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-black/60 dark:text-[#A2B3AA] hover:text-black dark:hover:text-[#F3F7F4] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {isSetupMode && (
                  <div>
                    <label
                      htmlFor="admin-password-confirm"
                      className="block text-sm font-medium text-black dark:text-[#DDE7E1] mb-1.5"
                    >
                      Confirmer le mot de passe
                    </label>
                    <input
                      id="admin-password-confirm"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="••••••••••••"
                      className="w-full px-3.5 py-2.5 text-sm sm:text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] placeholder:text-black/45 dark:placeholder:text-[#9DB0A5] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981] min-h-[44px]"
                    />
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3 rounded-lg bg-[#FEE2E2]/70 dark:bg-[#DC2626]/15 border border-[#DC2626]/30 text-sm text-[#991B1B] dark:text-[#FCA5A5]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#34D399] disabled:opacity-70 text-white dark:text-[#06110B] font-semibold text-sm sm:text-base transition-colors cursor-pointer min-h-[46px]"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {submitting
                      ? 'Vérification...'
                      : isSetupMode
                      ? 'Créer l’accès administrateur'
                      : 'Se connecter'}
                  </span>
                </button>
              </form>
            )}

            <div className="mt-6 pt-5 border-t border-[#0C1912]/10 dark:border-white/10 flex items-center justify-between text-xs text-black/60 dark:text-[#9DB0A5]">
              <span>Accès : /admin</span>
              <span>
                {status.backend === 'supabase'
                  ? 'Mode Supabase Auth'
                  : status.backend === 'server'
                  ? 'Mode serveur sécurisé'
                  : 'Non configuré'}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
