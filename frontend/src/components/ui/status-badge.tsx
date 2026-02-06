import { cn } from '@/lib/utils';
import { SlipStatus } from '@/types';
import { CheckCircle, XCircle, Clock, FileCheck } from 'lucide-react';

interface StatusBadgeProps {
  status: SlipStatus;
  className?: string;
  showIcon?: boolean;
}

const statusConfig: Record<SlipStatus, { label: string; className: string; icon: typeof CheckCircle }> = {
  pending: {
    label: 'Pending',
    className: 'bg-warning-light text-warning border-warning/20',
    icon: Clock,
  },
  approved: {
    label: 'Approved',
    className: 'bg-success-light text-success border-success/20',
    icon: CheckCircle,
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-error-light text-destructive border-destructive/20',
    icon: XCircle,
  },
  used: {
    label: 'Used',
    className: 'bg-muted text-muted-foreground border-border',
    icon: FileCheck,
  },
};

export function StatusBadge({ status, className, showIcon = true }: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border',
        config.className,
        className
      )}
    >
      {showIcon && <Icon className="w-3 h-3" />}
      {config.label}
    </span>
  );
}

interface EmergencyBadgeProps {
  className?: string;
}

export function EmergencyBadge({ className }: EmergencyBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border',
        'bg-emergency-light text-emergency border-emergency/20 animate-pulse-soft',
        className
      )}
    >
      <span className="w-2 h-2 rounded-full bg-emergency animate-pulse" />
      Emergency
    </span>
  );
}
