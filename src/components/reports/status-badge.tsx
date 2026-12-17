import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { DayStatus, EmailState } from "@/types";

const DAY_STYLES: Record<DayStatus, { label: string; className: string }> = {
  present: { label: "Present", className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" },
  late: { label: "Late", className: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" },
  absent: { label: "Absent", className: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300" },
  leave: { label: "Leave", className: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300" },
  warning: { label: "Warning", className: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300" },
  short_leave: { label: "Short leave", className: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300" },
  off: { label: "Off", className: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" },
  no_report: { label: "No report", className: "bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300" },
};

export function StatusBadge({ status }: { status: DayStatus }) {
  const s = DAY_STYLES[status];
  return (
    <Badge variant="secondary" className={cn("font-medium", s.className)}>
      {s.label}
    </Badge>
  );
}

export function EmailStatusBadge({ email }: { email: EmailState }) {
  if (email.status === "sent") {
    return (
      <Badge
        variant="secondary"
        className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
        title={email.sentAt ? `Sent ${new Date(email.sentAt).toLocaleString()}` : undefined}
      >
        Sent
      </Badge>
    );
  }
  if (email.status === "failed") {
    return (
      <Badge variant="destructive" title={email.error}>
        Failed
      </Badge>
    );
  }
  return <Badge variant="outline">Not sent</Badge>;
}