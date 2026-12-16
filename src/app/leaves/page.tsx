"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarOff, Check, Loader2, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { LeaveFormDialog } from "@/components/leaves/leave-form-dialog";
import { SlackSyncDialog } from "@/components/leaves/slack-sync-dialog";
import { fileUrl, getErrorMessage } from "@/lib/axios";
import { formatDay, formatRange } from "@/lib/format";
import { cn, getInitials } from "@/lib/utils";
import { useEmployeeStore } from "@/store/useEmployeeStore";
import { useLeaveStore } from "@/store/useLeaveStore";
import type { Leave, LeaveStatus, SlackSyncResult } from "@/types";

type Filter = LeaveStatus | "all";

const STATUS_STYLE: Record<LeaveStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" },
  approved: { label: "Approved", className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" },
  rejected: { label: "Rejected", className: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300" },
};

export default function LeavesPage() {
  const { leaves, loading, error, slackConfigured, fetchLeaves, fetchSlackStatus, syncSlack, setStatus, deleteLeave } =
    useLeaveStore();
  const fetchEmployees = useEmployeeStore((s) => s.fetchEmployees);

  const [filter, setFilter] = useState<Filter>("all");
  const [dialog, setDialog] = useState<{ open: boolean; leave: Leave | null }>({ open: false, leave: null });
  const [toDelete, setToDelete] = useState<Leave | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<SlackSyncResult | null>(null);

  useEffect(() => {
    fetchLeaves();
    fetchEmployees();
    fetchSlackStatus();
  }, [fetchLeaves, fetchEmployees, fetchSlackStatus]);

  const counts = useMemo(
    () => ({
      all: leaves.length,
      pending: leaves.filter((l) => l.status === "pending").length,
      approved: leaves.filter((l) => l.status === "approved").length,
      rejected: leaves.filter((l) => l.status === "rejected").length,
    }),
    [leaves]
  );
  const shown = filter === "all" ? leaves : leaves.filter((l) => l.status === filter);

  async function change(leave: Leave, status: LeaveStatus) {
    try {
      await setStatus(leave._id, status);
      toast.success(status === "approved" ? "Leave approved" : "Leave rejected");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    const target = toDelete;
    setToDelete(null);
    try {
      await deleteLeave(target._id);
      toast.success("Leave deleted");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  async function sync() {
    setSyncing(true);
    try {
      const result = await syncSlack();
      setSyncResult(result);
      if (result.imported > 0) setFilter("pending");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSyncing(false);
    }
  }

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <Button
              key={f.value}
              size="sm"
              variant={filter === f.value ? "default" : "outline"}
              onClick={() => setFilter(f.value)}
            >
              {f.label} ({counts[f.value]})
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={syncing || slackConfigured === false}
            title={slackConfigured === false ? "Slack isn't connected yet" : "Read the Slack leave channel"}
            onClick={sync}
          >
            {syncing ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
            Sync from Slack
          </Button>
          <Button onClick={() => setDialog({ open: true, leave: null })}>
            <Plus className="size-4" />
            Add leave
          </Button>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        Only <strong>approved</strong> leaves count. After approving or changing leaves, open the report and click{" "}
        <strong>Recalculate</strong> to apply them.
        {slackConfigured === false && (
          <>
            {" "}
            Slack isn&apos;t connected yet: add <code>SLACK_BOT_TOKEN</code> and <code>SLACK_LEAVE_CHANNEL_ID</code> to
            the backend <code>.env</code>.
          </>
        )}
      </p>

      {error ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10">
            <p className="text-sm text-destructive">{error}</p>
            <Button variant="outline" onClick={fetchLeaves}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : loading && leaves.length === 0 ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <CalendarOff className="size-10 text-muted-foreground" />
            <div>
              <p className="font-medium">{leaves.length === 0 ? "No leaves yet" : "Nothing in this filter"}</p>
              <p className="text-sm text-muted-foreground">
                Add a leave by hand, or sync the Slack channel to review what people announced.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Note / message</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((leave) => {
                const emp = leave.employee;
                const style = STATUS_STYLE[leave.status];
                const guessed = leave.note?.startsWith("⚠");
                return (
                  <TableRow key={leave._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={fileUrl(emp?.image)} alt={emp?.name ?? ""} className="object-cover" />
                          <AvatarFallback>{getInitials(emp?.name ?? "?")}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{emp?.name ?? "Deleted employee"}</span>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{formatRange(leave.startDate, leave.endDate)}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{leave.source === "slack" ? "Slack" : "Manual"}</Badge>
                    </TableCell>
                    <TableCell className="max-w-72">
                      {leave.note && (
                        <div
                          className={cn(
                            "truncate text-sm",
                            guessed && "font-medium text-amber-700 dark:text-amber-400"
                          )}
                          title={leave.note}
                        >
                          {leave.note}
                        </div>
                      )}
                      {leave.slack?.text && (
                        <div className="text-xs text-muted-foreground" title={leave.slack.text}>
                          {leave.slack.postedOn && <span>Posted {formatDay(leave.slack.postedOn)}: </span>}
                          <span className="line-clamp-2">“{leave.slack.text}”</span>
                        </div>
                      )}
                      {!leave.note && !leave.slack?.text && <span className="text-muted-foreground">—</span>}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={cn("font-medium", style.className)}>
                        {style.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        {leave.status !== "approved" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Approve"
                            aria-label="Approve leave"
                            onClick={() => change(leave, "approved")}
                          >
                            <Check className="size-4 text-emerald-600" />
                          </Button>
                        )}
                        {leave.status !== "rejected" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Reject"
                            aria-label="Reject leave"
                            onClick={() => change(leave, "rejected")}
                          >
                            <X className="size-4 text-red-600" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Edit dates"
                          aria-label="Edit leave"
                          onClick={() => setDialog({ open: true, leave })}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Delete"
                          aria-label="Delete leave"
                          onClick={() => setToDelete(leave)}
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <LeaveFormDialog
        open={dialog.open}
        leave={dialog.leave}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
      />
      <SlackSyncDialog result={syncResult} onClose={() => setSyncResult(null)} />

      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this leave?</AlertDialogTitle>
            <AlertDialogDescription>
              It is removed permanently. Reports that already used it keep their numbers until you recalculate them.
              If it came from Slack, a later sync would bring the message back as pending. Reject it instead to keep it out.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className={buttonVariants({ variant: "destructive" })} onClick={confirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}