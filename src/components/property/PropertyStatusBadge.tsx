import { Badge, type BadgeTone } from '@/components/common/Badge';
import {
  AVAILABILITY_LABELS,
  MANAGEMENT_STATUS_LABELS,
  VERIFICATION_LABELS,
  VISIT_STATUS_LABELS,
} from '@/utils/labels';
import { getManagementStatusGroup } from '@/utils/propertyStatus';
import type {
  AvailabilityStatus,
  ManagementStatusGroup,
  VerificationStatus,
} from '@/types/property';
import type { VisitStatus } from '@/types/visit';

const AVAILABILITY_TONES: Record<AvailabilityStatus, BadgeTone> = {
  draft: 'neutral',
  pending: 'warning',
  available: 'success',
  unavailable: 'outline',
  rented: 'info',
  archived: 'neutral',
};

const VERIFICATION_TONES: Record<VerificationStatus, BadgeTone> = {
  unverified: 'neutral',
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
};

const VISIT_TONES: Record<VisitStatus, BadgeTone> = {
  pending: 'warning',
  confirmed: 'success',
  completed: 'info',
  cancelled: 'danger',
  rescheduled: 'accent',
};

export function AvailabilityBadge({ status }: { status: AvailabilityStatus }) {
  return (
    <Badge tone={AVAILABILITY_TONES[status]} dot>
      {AVAILABILITY_LABELS[status]}
    </Badge>
  );
}

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  return (
    <Badge tone={VERIFICATION_TONES[status]} dot>
      {VERIFICATION_LABELS[status]}
    </Badge>
  );
}

/**
 * Statut de gestion unifié :
 * brouillon, rejetée, en attente, publiée, indisponible, louée, archivée.
 */
export function ManagementStatusBadge({
  availability,
  verification,
}: {
  availability: AvailabilityStatus;
  verification: VerificationStatus;
}) {
  const group: Exclude<ManagementStatusGroup, 'all'> = getManagementStatusGroup({
    availability_status: availability,
    verification_status: verification,
  });
  return (
    <Badge tone={AVAILABILITY_TONES[group as AvailabilityStatus]} dot>
      {MANAGEMENT_STATUS_LABELS[group]}
    </Badge>
  );
}

export function VisitStatusBadge({ status }: { status: VisitStatus }) {
  return (
    <Badge tone={VISIT_TONES[status]} dot>
      {VISIT_STATUS_LABELS[status]}
    </Badge>
  );
}
