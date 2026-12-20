import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Building2,
  Info,
  Mail,
  Phone,
  Search,
  SearchX,
  ShieldCheck,
  UserCheck,
  UserPlus,
  UserRound,
  Users,
  UserX,
} from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState, InlineError } from '@/components/common/ErrorState';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { Textarea } from '@/components/common/Textarea';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { useCreateAgent, useSetUserActive, useUsers } from '@/hooks/useUsers';
import { DEMO_PASSWORD } from '@/data/users';
import { formatDateShort } from '@/utils/formatDate';
import { ROLE_LABELS } from '@/utils/labels';
import {
  emailField,
  firstNameField,
  lastNameField,
  phoneField,
} from '@/utils/validators';
import { cn } from '@/utils/cn';
import type { User } from '@/types/user';

type UserTab = 'user' | 'agent';

const agentSchema = z.object({
  first_name: firstNameField,
  last_name: lastNameField,
  email: emailField,
  phone: phoneField,
  agency_name: z
    .string()
    .trim()
    .min(2, 'Indiquez le nom de l’agence (2 caractères minimum).')
    .max(60, 'Le nom de l’agence est trop long.'),
  bio: z.string().trim().max(300, 'La présentation ne doit pas dépasser 300 caractères.'),
});

type AgentFormValues = z.infer<typeof agentSchema>;

export function AdminUsersPage() {
  const { user: actor } = useAuth();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab: UserTab = searchParams.get('role') === 'agent' ? 'agent' : 'user';

  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<User | null>(null);

  const usersQuery = useUsers();
  const createAgent = useCreateAgent();
  const setUserActive = useSetUserActive();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AgentFormValues>({
    resolver: zodResolver(agentSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      agency_name: '',
      bio: '',
    },
  });

  const allUsers = useMemo(() => usersQuery.data ?? [], [usersQuery.data]);
  const tenants = allUsers.filter((item) => item.role === 'user');
  const agents = allUsers.filter((item) => item.role === 'agent');
  const suspended = allUsers.filter((item) => !item.is_active);

  const setTab = (next: UserTab) => {
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);
        params.set('role', next);
        return params;
      },
      { replace: true },
    );
  };

  const visible = useMemo(() => {
    const source = tab === 'agent' ? agents : tenants;
    const needle = search.trim().toLowerCase();
    if (!needle) return source;
    return source.filter((item) =>
      [item.first_name, item.last_name, item.email, item.phone, item.agency_name ?? '']
        .join(' ')
        .toLowerCase()
        .includes(needle),
    );
  }, [tab, agents, tenants, search]);

  const openCreate = () => {
    reset({
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      agency_name: '',
      bio: '',
    });
    setCreateError(null);
    setCreateOpen(true);
  };

  const closeCreate = () => {
    if (isSubmitting) return;
    setCreateOpen(false);
  };

  const onCreateAgent = handleSubmit(async (values) => {
    if (!actor) return;
    setCreateError(null);
    try {
      const created = await createAgent.mutateAsync({
        actor,
        input: {
          first_name: values.first_name,
          last_name: values.last_name,
          email: values.email,
          phone: values.phone,
          agency_name: values.agency_name,
          bio: values.bio.trim() || undefined,
        },
      });
      toast.success(
        'Compte agent créé',
        `${created.first_name} ${created.last_name} peut se connecter avec ${created.email} et le mot de passe de démonstration ${DEMO_PASSWORD}.`,
      );
      setCreateOpen(false);
      setTab('agent');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'La création du compte a échoué.';
      setCreateError(message);
    }
  });

  const handleToggleActive = async () => {
    if (!actor || !statusTarget) return;
    const nextActive = !statusTarget.is_active;
    try {
      await setUserActive.mutateAsync({
        actor,
        userId: statusTarget.id,
        isActive: nextActive,
      });
      toast.success(
        nextActive ? 'Compte réactivé' : 'Compte suspendu',
        nextActive
          ? `${statusTarget.first_name} ${statusTarget.last_name} peut de nouveau se connecter.`
          : `${statusTarget.first_name} ${statusTarget.last_name} ne peut plus se connecter ni effectuer d’action.`,
      );
      setStatusTarget(null);
    } catch (error) {
      toast.error(
        'Opération impossible',
        error instanceof Error ? error.message : 'Une erreur inattendue est survenue.',
      );
      setStatusTarget(null);
    }
  };

  const tabCounts: Record<UserTab, number> = { user: tenants.length, agent: agents.length };
  const activeTabCount = visible.filter((item) => item.is_active).length;
  const suspendedTabCount = visible.length - activeTabCount;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Administration · Comptes"
        title="Utilisateurs et agents"
        description="Consultez les comptes locataires et agents partenaires, créez de nouveaux comptes agents et suspendez ou réactivez un compte si nécessaire. Les administrateurs ne figurent pas dans cette liste pour éviter toute auto-suspension."
        actions={
          <Button onClick={openCreate} leftIcon={<UserPlus className="size-4" aria-hidden="true" />}>
            Créer un compte agent
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Locataires"
          value={tenants.length}
          icon={UserRound}
          tone="primary"
          hint={`${tenants.filter((item) => item.is_active).length} compte(s) actif(s)`}
        />
        <StatCard
          label="Agents partenaires"
          value={agents.length}
          icon={Building2}
          tone="secondary"
          hint={`${agents.filter((item) => item.is_active).length} agent(s) actif(s)`}
        />
        <StatCard
          label="Comptes actifs"
          value={allUsers.length - suspended.length}
          icon={UserCheck}
          tone="accent"
          hint="Peuvent se connecter et agir selon leur rôle"
        />
        <StatCard
          label="Comptes suspendus"
          value={suspended.length}
          icon={UserX}
          tone="amber"
          hint="Connexion et actions bloquées, données conservées"
        />
      </div>

      {/* Onglets */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex w-fit rounded-2xl border border-primary-900/10 bg-white p-1 shadow-[0_1px_2px_rgba(18,60,50,0.03)]" role="tablist" aria-label="Type de compte">
          {(['user', 'agent'] as UserTab[]).map((key) => {
            const active = tab === key;
            const Icon = key === 'user' ? Users : Building2;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(key)}
                className={cn(
                  'inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all',
                  active ? 'bg-primary-800 text-white shadow-sm' : 'text-primary-900/65 hover:text-primary-900',
                )}
              >
                <Icon className={cn('size-4', active ? 'text-accent-400' : 'text-ink/45')} aria-hidden="true" />
                {key === 'user' ? 'Locataires' : 'Agents'}
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[0.66rem] font-bold leading-none',
                    active ? 'bg-white/15 text-white' : 'bg-primary-50 text-primary-700',
                  )}
                >
                  {tabCounts[key]}
                </span>
              </button>
            );
          })}
        </div>

        <Input
          containerClassName="w-full lg:max-w-sm"
          aria-label="Rechercher un compte"
          placeholder="Nom, e-mail, téléphone, agence…"
          leftIcon={<Search className="size-4" aria-hidden="true" />}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {/* Liste */}
      {usersQuery.isLoading ? (
        <div className="overflow-hidden rounded-3xl border border-primary-900/8 bg-white">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4 border-b border-line px-5 py-4 last:border-0">
              <div className="skeleton size-11 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-4 w-48 rounded-full" />
                <div className="skeleton h-3 w-64 rounded-full" />
              </div>
              <div className="skeleton h-9 w-28 rounded-xl" />
            </div>
          ))}
        </div>
      ) : usersQuery.isError ? (
        <ErrorState
          title="Impossible de charger les comptes"
          message="Une erreur est survenue lors de la récupération des utilisateurs."
          onRetry={() => void usersQuery.refetch()}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          className="bg-white py-14"
          icon={search.trim() ? SearchX : Users}
          title={
            search.trim()
              ? 'Aucun compte ne correspond à votre recherche'
              : tab === 'agent'
                ? 'Aucun agent partenaire'
                : 'Aucun locataire inscrit'
          }
          description={
            search.trim()
              ? 'Essayez avec un autre nom, une adresse e-mail ou une agence.'
              : tab === 'agent'
                ? 'Créez un premier compte agent pour qu’il puisse publier des annonces après validation.'
                : 'Les comptes créés depuis la page d’inscription apparaîtront ici.'
          }
          action={
            search.trim() ? (
              <Button variant="outline" onClick={() => setSearch('')}>
                Effacer la recherche
              </Button>
            ) : tab === 'agent' ? (
              <Button onClick={openCreate} leftIcon={<UserPlus className="size-4" aria-hidden="true" />}>
                Créer un compte agent
              </Button>
            ) : undefined
          }
        />
      ) : (
        <section className="overflow-hidden rounded-3xl border border-primary-900/8 bg-white shadow-soft">
          <div className="hidden items-center gap-4 border-b border-line bg-primary-50/50 px-5 py-3 text-[0.68rem] font-bold uppercase tracking-[0.1em] text-ink/45 lg:flex">
            <span className="flex-1">Compte</span>
            <span className="w-56">Coordonnées</span>
            <span className="w-32">Inscription</span>
            <span className="w-24">Statut</span>
            <span className="w-28 text-right">Action</span>
          </div>
          <ul className="divide-y divide-line">
            {visible.map((account) => (
              <li
                key={account.id}
                className="flex flex-col gap-3 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:gap-4"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                  <Avatar firstName={account.first_name} lastName={account.last_name} size="md" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-primary-900">
                        {account.first_name} {account.last_name}
                      </p>
                      <Badge tone={account.role === 'agent' ? 'secondary' : 'neutral'}>
                        {ROLE_LABELS[account.role]}
                      </Badge>
                    </div>
                    <p className="mt-0.5 truncate text-[0.78rem] text-ink/50">
                      {account.role === 'agent'
                        ? account.agency_name ?? 'Agence non renseignée'
                        : account.bio || 'Compte locataire'}
                    </p>
                  </div>
                </div>

                <div className="w-full min-w-0 space-y-1 text-[0.8rem] text-ink/65 lg:w-56 lg:shrink-0">
                  <p className="flex items-center gap-1.5 truncate">
                    <Mail className="size-3.5 shrink-0 text-secondary-600" aria-hidden="true" />
                    <span className="truncate">{account.email}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Phone className="size-3.5 shrink-0 text-secondary-600" aria-hidden="true" />
                    {account.phone}
                  </p>
                </div>

                <div className="w-32 shrink-0 text-[0.8rem] text-ink/55">
                  <span className="lg:hidden">Inscrit le </span>
                  {formatDateShort(account.created_at)}
                </div>

                <div className="w-24 shrink-0">
                  <Badge tone={account.is_active ? 'success' : 'danger'} dot>
                    {account.is_active ? 'Actif' : 'Suspendu'}
                  </Badge>
                </div>

                <div className="flex shrink-0 lg:w-28 lg:justify-end">
                  <Button
                    size="sm"
                    variant={account.is_active ? 'danger-outline' : 'outline'}
                    onClick={() => setStatusTarget(account)}
                    leftIcon={
                      account.is_active ? (
                        <UserX className="size-4" aria-hidden="true" />
                      ) : (
                        <UserCheck className="size-4" aria-hidden="true" />
                      )
                    }
                  >
                    {account.is_active ? 'Suspendre' : 'Réactiver'}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-primary-50/30 px-5 py-3 text-[0.78rem] text-ink/50">
            <span>
              {visible.length} compte{visible.length > 1 ? 's' : ''} affiché{visible.length > 1 ? 's' : ''} ·{' '}
              {activeTabCount} actif{activeTabCount > 1 ? 's' : ''} · {suspendedTabCount} suspendu
              {suspendedTabCount > 1 ? 's' : ''}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-secondary-600" aria-hidden="true" />
              Toute suspension est tracée dans le journal d’activité
            </span>
          </div>
        </section>
      )}

      {/* Création agent */}
      <Modal
        open={createOpen}
        onClose={closeCreate}
        title="Créer un compte agent"
        description="L’agent pourra se connecter avec le mot de passe de démonstration et créer des annonces, qui devront être validées par un administrateur."
        size="lg"
        closeOnBackdrop={!isSubmitting}
        hideCloseButton={isSubmitting}
        icon={
          <span className="grid size-10 place-items-center rounded-2xl bg-primary-50 text-primary-800">
            <UserPlus className="size-5" aria-hidden="true" />
          </span>
        }
        footer={
          <>
            <Button variant="outline" onClick={closeCreate} disabled={isSubmitting}>
              Annuler
            </Button>
            <Button
              type="submit"
              form="create-agent-form"
              loading={isSubmitting}
              leftIcon={<UserPlus className="size-4" aria-hidden="true" />}
            >
              Créer le compte agent
            </Button>
          </>
        }
      >
        <form
          id="create-agent-form"
          onSubmit={(event) => void onCreateAgent(event)}
          className="flex flex-col gap-4"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Prénom"
              required
              placeholder="Ex. : Sarah"
              autoComplete="off"
              error={errors.first_name?.message}
              {...register('first_name')}
            />
            <Input
              label="Nom"
              required
              placeholder="Ex. : Bemba"
              autoComplete="off"
              error={errors.last_name?.message}
              {...register('last_name')}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Adresse e-mail"
              type="email"
              required
              placeholder="prenom.nom@agence.cg"
              autoComplete="off"
              leftIcon={<Mail className="size-4" aria-hidden="true" />}
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Téléphone"
              type="tel"
              required
              placeholder="06 123 4567"
              autoComplete="off"
              leftIcon={<Phone className="size-4" aria-hidden="true" />}
              error={errors.phone?.message}
              {...register('phone')}
            />
          </div>

          <Input
            label="Agence / structure"
            required
            placeholder="Ex. : Bacongo Conseil"
            autoComplete="off"
            leftIcon={<Building2 className="size-4" aria-hidden="true" />}
            error={errors.agency_name?.message}
            {...register('agency_name')}
          />

          <Textarea
            label="Présentation (facultatif)"
            rows={3}
            placeholder="Zone d’intervention, spécialités, expérience…"
            hint="300 caractères maximum."
            error={errors.bio?.message}
            {...register('bio')}
          />

          <div className="flex items-start gap-2.5 rounded-xl border border-accent-200/70 bg-accent-50/70 px-3.5 py-3 text-[0.8rem] leading-relaxed text-ink/70">
            <Info className="mt-0.5 size-4 shrink-0 text-accent-700" aria-hidden="true" />
            <p>
              Compte de démonstration : le mot de passe initial sera{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[0.76rem] text-primary-900">
                {DEMO_PASSWORD}
              </code>
              . Aucun e-mail d’invitation n’est envoyé et l’authentification reste simulée.
            </p>
          </div>

          {createError && <InlineError>{createError}</InlineError>}
        </form>
      </Modal>

      {/* Confirmation suspension / réactivation */}
      <ConfirmDialog
        open={statusTarget !== null}
        onClose={() => {
          if (!setUserActive.isPending) setStatusTarget(null);
        }}
        onConfirm={handleToggleActive}
        title={statusTarget?.is_active ? 'Suspendre ce compte ?' : 'Réactiver ce compte ?'}
        description={
          statusTarget
            ? statusTarget.is_active
              ? `${statusTarget.first_name} ${statusTarget.last_name} (${statusTarget.email}) ne pourra plus se connecter ni effectuer d’action. Ses annonces, favoris et visites sont conservés.`
              : `${statusTarget.first_name} ${statusTarget.last_name} (${statusTarget.email}) pourra de nouveau se connecter et utiliser la plateforme selon son rôle.`
            : undefined
        }
        confirmLabel={statusTarget?.is_active ? 'Suspendre le compte' : 'Réactiver le compte'}
        variant={statusTarget?.is_active ? 'danger' : 'primary'}
        loading={setUserActive.isPending}
      />
    </div>
  );
}
