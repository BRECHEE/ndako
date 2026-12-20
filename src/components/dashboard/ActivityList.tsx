import {
  CalendarCheck,
  CalendarClock,
  CalendarX,
  CheckCircle2,
  MapPinned,
  Pencil,
  PlusCircle,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  UserCog,
  UserPlus,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { ROLE_LABELS } from '@/utils/labels';
import { formatDateTime, formatRelativeTime } from '@/utils/formatDate';
import type { ActivityAction, ActivityLog } from '@/types/common';
import { cn } from '@/utils/cn';

interface ActionVisual {
  icon: LucideIcon;
  tone: string;
}

const ACTION_VISUALS: Record<ActivityAction, ActionVisual> = {
  'property.created': { icon: PlusCircle, tone: 'bg-primary-50 text-primary-700' },
  'property.updated': { icon: Pencil, tone: 'bg-primary-50 text-primary-700' },
  'property.submitted': { icon: Send, tone: 'bg-amber-50 text-amber-700' },
  'property.approved': { icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
  'property.rejected': { icon: XCircle, tone: 'bg-red-50 text-red-600' },
  'property.status_changed': { icon: RefreshCw, tone: 'bg-sky-50 text-sky-700' },
  'visit.created': { icon: CalendarCheck, tone: 'bg-secondary-50 text-secondary-700' },
  'visit.confirmed': { icon: CalendarCheck, tone: 'bg-emerald-50 text-emerald-700' },
  'visit.rescheduled': { icon: CalendarClock, tone: 'bg-accent-50 text-accent-700' },
  'visit.cancelled': { icon: CalendarX, tone: 'bg-red-50 text-red-600' },
  'visit.completed': { icon: ShieldCheck, tone: 'bg-sky-50 text-sky-700' },
  'visit.reassigned': { icon: UserCog, tone: 'bg-violet-50 text-violet-700' },
  'user.registered': { icon: UserPlus, tone: 'bg-secondary-50 text-secondary-700' },
  'user.profile_updated': { icon: Pencil, tone: 'bg-primary-50 text-primary-700' },
  'user.suspended': { icon: XCircle, tone: 'bg-red-50 text-red-600' },
  'user.reactivated': { icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-700' },
  'agent.created': { icon: UserPlus, tone: 'bg-violet-50 text-violet-700' },
  'neighborhood.created': { icon: MapPinned, tone: 'bg-secondary-50 text-secondary-700' },
  'neighborhood.updated': { icon: MapPinned, tone: 'bg-sky-50 text-sky-700' },
  'neighborhood.deleted': { icon: MapPinned, tone: 'bg-red-50 text-red-600' },
  'settings.updated': { icon: Settings, tone: 'bg-primary-50 text-primary-700' },
};

interface ActivityListProps {
  logs: ActivityLog[];
  className?: string;
}

/** Journal d'activité lisible : icône par type d'action, auteur, rôle et horodatage. */
export function ActivityList({ logs, className }: ActivityListProps) {
  if (logs.length === 0) {
    return (
      <p className={cn('rounded-2xl border border-dashed border-primary-900/15 px-4 py-8 text-center text-sm text-ink/50', className)}>
        Aucune activité enregistrée pour le moment.
      </p>
    );
  }

  return (
    <ol className={cn('flex flex-col', className)}>
      {logs.map((log, index) => {
        const visual = ACTION_VISUALS[log.action] ?? {
          icon: RefreshCw,
          tone: 'bg-primary-50 text-primary-700',
        };
        const Icon = visual.icon;
        return (
          <li
            key={log.id}
            className={cn(
              'flex items-start gap-3.5 py-4 first:pt-0 last:pb-0',
              index < logs.length - 1 && 'border-b border-line',
            )}
          >
            <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', visual.tone)}>
              <Icon className="size-[1.1rem]" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-relaxed text-ink/80">{log.description}</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.72rem] text-ink/45">
                <span
                  className="font-medium text-ink/60"
                  title={formatDateTime(log.created_at)}
                >
                  {formatRelativeTime(log.created_at)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="rounded-full bg-primary-50 px-2 py-0.5 font-semibold text-primary-700">
                  {ROLE_LABELS[log.actor_role]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{log.actor_name}</span>
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
