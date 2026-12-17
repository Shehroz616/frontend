"use client";

import { useEffect, useMemo, useRef, useState, Suspense } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { ExternalLink, Eye, Loader2, RefreshCw, Send, Download } from "lucide-react";
import { downloadFile } from "@/lib/download";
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
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DaysDialog } from "@/components/reports/days-dialog";
import { EmailStatusBadge } from "@/components/reports/status-badge";
import { API_URL, fileUrl, getErrorMessage } from "@/lib/axios";
import { formatDate, monthLabel } from "@/lib/format";
import { rulesEqual } from "@/lib/rules";
import { getInitials } from "@/lib/utils";
import { useEmployeeStore } from "@/store/useEmployeeStore";
import { useReportStore } from "@/store/useReportStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import type { EmployeeReport } from "@/types";

function ReportDetailContent() {
  const { id } = useParams<{ id: string }>();
  const { report, reportError, fetchReport, sendToEmployee, recalculateReport } = useReportStore();
  const employees = useEmployeeStore((s) => s.employees);
  const fetchEmployees = useEmployeeStore((s) => s.fetchEmployees);
  const settings = useSettingsStore((s) => s.settings);
  const fetchSettings = useSettingsStore((s) => s.fetchSettings);

  const [detail, setDetail] = useState<EmployeeReport | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [recalcOpen, setRecalcOpen] = useState(false);
  const [recalculating, setRecalculating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const cancelRef = useRef(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchReport(id);
    fetchEmployees();
    fetchSettings();
  }, [id, fetchReport, fetchEmployees, fetchSettings]);

  const empMap = useMemo(() => new Map(employees.map((e) => [e._id, e])), [employees]);
  const current = report && report._id === id ? report : null;

  if (reportError && !current) return <p className="text-sm text-destructive">{reportError}</p>;
  if (!current) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const totals = current.records.reduce(
    (t, r) => ({
      late: t.late + r.summary.late,
      absent: t.absent + r.summary.absent,
      shortLeave: t.shortLeave + r.summary.shortLeave,
      warning: t.warning + r.summary.warning,
    }),
    { late: 0, absent: 0, shortLeave: 0, warning: 0 }
  );
  const sentCount = current.records.filter((r) => r.email.status === "sent").length;
  const unsentCount = current.records.length - sentCount;
  const rules = current.rulesSnapshot;
  const rulesChanged = !!settings && !rulesEqual(settings, rules);

  async function recalculate() {
    setRecalcOpen(false);
    setRecalculating(true);
    try {
      const { changedEmployees, emailsReset } = await recalculateReport(current!._id);
      if (changedEmployees === 0) {
        toast.success("Recalculated. No results changed.");
      } else {
        const people = `${changedEmployees} employee${changedEmployees === 1 ? "" : "s"} changed`;
        const resent = emailsReset
          ? `; ${emailsReset} already-emailed report${emailsReset === 1 ? " is" : "s are"} marked unsent so you can resend`
          : "";
        toast.success(`Recalculated. ${people}${resent}.`);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setRecalculating(false);
    }
  }

  async function exportExcel() {
    setExporting(true);
    try {
      const mm = String(current!.month).padStart(2, "0");
      await downloadFile(`/reports/${current!._id}/export`, `attendance-${current!.year}-${mm}.xlsx`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setExporting(false);
    }
  }

  async function sendOne(rec: EmployeeReport) {
    setBusy(true);
    setActiveId(rec.employee);
    try {
      const result = await sendToEmployee(current!._id, rec.employee);
      if (result.status === "sent") toast.success(`Sent to ${rec.name}`);
      else toast.error(`${rec.name}: ${result.error ?? "failed to send"}`);
    } catch (err) {
      toast.error(`${rec.name}: ${getErrorMessage(err)}`);
    } finally {
      setBusy(false);
      setActiveId(null);
    }
  }

  async function sendAll() {
    setConfirmOpen(false);
    const pending = current!.records.filter((r) => r.email.status !== "sent");
    if (pending.length === 0) return;

    cancelRef.current = false;
    setBusy(true);
    setProgress({ done: 0, total: pending.length });
    let sent = 0;
    let failed = 0;

    for (const [i, rec] of pending.entries()) {
      if (cancelRef.current) break;
      setActiveId(rec.employee);
      try {
        const result = await sendToEmployee(current!._id, rec.employee);
        if (result.status === "sent") sent++;
        else failed++;
      } catch {
        failed++;
      }
      setProgress({ done: i + 1, total: pending.length });
    }

    setBusy(false);
    setActiveId(null);
    setProgress(null);
    const stopped = cancelRef.current ? " (stopped early)" : "";
    if (failed > 0) toast.error(`${sent} sent, ${failed} failed${stopped}. Failed rows can be retried.`);
    else toast.success(`${sent} emails sent${stopped}`);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">{monthLabel(current.month, current.year)}</h2>
          <p className="text-sm text-muted-foreground">
            Generated {formatDate(current.createdAt)}
            {current.sourceFileName ? ` from ${current.sourceFileName}` : ""}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Rules used: late after {rules.lateAfter} · short leave if arriving {rules.shortLeaveArrivalFrom}–
            {rules.shortLeaveArrivalUntil} or leaving before {rules.earlyCheckoutBefore}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={exporting} onClick={exportExcel}>
            {exporting ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
            Export Excel
          </Button>
          <Button variant="outline" disabled={busy || recalculating} onClick={() => setRecalcOpen(true)}>
            {recalculating ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
            Recalculate
          </Button>
          <Button disabled={busy || recalculating || unsentCount === 0} onClick={() => setConfirmOpen(true)}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            {unsentCount === 0 ? "All emails sent" : `Send to ${unsentCount} unsent`}
          </Button>
        </div>
      </div>

      {rulesChanged && (
        <div className="flex flex-col gap-3 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
          <span>Your rules have changed since this report was generated, so these results are out of date.</span>
          <Button size="sm" variant="outline" disabled={busy || recalculating} onClick={() => setRecalcOpen(true)}>
            <RefreshCw className="size-4" />
            Recalculate now
          </Button>
        </div>
      )}

      {current.notices && current.notices.length > 0 && (
        <div className="space-y-1 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
          {current.notices.map((n) => (
            <p key={n}>{n}</p>
          ))}
        </div>
      )}

      {progress && (
        <Card>
          <CardContent className="space-y-2 py-4">
            <div className="flex items-center justify-between text-sm">
              <span>
                Sending {progress.done} of {progress.total}…
              </span>
              <Button variant="outline" size="sm" onClick={() => (cancelRef.current = true)}>
                Stop after current
              </Button>
            </div>
            <Progress value={(progress.done / progress.total) * 100} />
          </CardContent>
        </Card>
      )}

      {/* Totals */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader>
            <CardDescription>Employees</CardDescription>
            <CardTitle className="text-2xl">{current.records.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Late days</CardDescription>
            <CardTitle className="text-2xl text-amber-600">{totals.late}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Absent days</CardDescription>
            <CardTitle className="text-2xl text-red-600">{totals.absent}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Short leaves / warnings</CardDescription>
            <CardTitle className="text-2xl">
              <span className="text-blue-600">{totals.shortLeave}</span>
              {" / "}
              <span className="text-orange-600">{totals.warning}</span>
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Emails sent</CardDescription>
            <CardTitle className="text-2xl">
              {sentCount} / {current.records.length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Matching problems */}
      {current.unmatched.length > 0 && (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
          <p className="font-medium">In the Excel file but not added as employees (skipped):</p>
          <p>{current.unmatched.map((p) => `${p.name} (ID ${p.machineId})`).join(", ")}</p>
          <p className="mt-1 text-xs">
            Add them under Employees using these Machine IDs, then delete this report and upload the file again.
          </p>
        </div>
      )}
      {current.missingFromFile.length > 0 && (
        <div className="rounded-md border p-4 text-sm">
          <p className="font-medium">Active employees who aren&apos;t in the Excel file:</p>
          <p className="text-muted-foreground">
            {current.missingFromFile.map((p) => `${p.name} (ID ${p.machineId})`).join(", ")}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Check their Machine ID, or mark them inactive if they shouldn&apos;t get reports.
          </p>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead className="text-center">Attended</TableHead>
              <TableHead className="text-center">Late</TableHead>
              <TableHead className="text-center">Absent</TableHead>
              <TableHead className="text-center">Leave</TableHead>
              <TableHead className="text-center">Short leave</TableHead>
              <TableHead className="text-center">Warnings</TableHead>
              <TableHead className="text-center">No report</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {current.records.map((rec) => {
              const emp = empMap.get(rec.employee);
              return (
                <TableRow key={rec.employee}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={fileUrl(emp?.image)} alt={rec.name} className="object-cover" />
                        <AvatarFallback>{getInitials(rec.name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{rec.name}</div>
                        <div className="text-xs text-muted-foreground">{emp?.email ?? `ID ${rec.machineId}`}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">{rec.summary.present}</TableCell>
                  <TableCell className="text-center">{rec.summary.late || "—"}</TableCell>
                  <TableCell className="text-center">{rec.summary.absent || "—"}</TableCell>
                  <TableCell className="text-center">{rec.summary.leave || "—"}</TableCell>
                  <TableCell className="text-center">{rec.summary.shortLeave || "—"}</TableCell>
                  <TableCell className="text-center">{rec.summary.warning || "—"}</TableCell>
                  <TableCell className="text-center">{rec.summary.noReport || "—"}</TableCell>
                  <TableCell>
                    <EmailStatusBadge email={rec.email} />
                    {rec.email.status === "failed" && rec.email.error && (
                      <div className="mt-1 max-w-48 truncate text-xs text-destructive" title={rec.email.error}>
                        {rec.email.error}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        title="View days"
                        aria-label={`View days for ${rec.name}`}
                        onClick={() => setDetail(rec)}
                      >
                        <Eye className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Preview email"
                        aria-label={`Preview email for ${rec.name}`}
                        onClick={() =>
                          window.open(`${API_URL}/api/reports/${current._id}/preview/${rec.employee}`, "_blank")
                        }
                      >
                        <ExternalLink className="size-4" />
                      </Button>
                      <Button variant="outline" size="sm" disabled={busy || recalculating} onClick={() => sendOne(rec)}>
                        {activeId === rec.employee ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Send className="size-4" />
                        )}
                        {rec.email.status === "sent" ? "Resend" : "Send"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <DaysDialog record={detail} onClose={() => setDetail(null)} />

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Send {unsentCount} emails?</AlertDialogTitle>
            <AlertDialogDescription>
              Each employee receives only their own report, one email at a time. People who were already sent
              their report are skipped. Sent emails can&apos;t be recalled.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={sendAll}>Send emails</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={recalcOpen} onOpenChange={setRecalcOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Recalculate with your current rules?</AlertDialogTitle>
            <AlertDialogDescription>
              Every employee&apos;s days are re-checked against the rules saved in Settings. If someone who was
              already emailed gets different results, they are marked as unsent so you can send them the
              corrected report. Nothing is emailed automatically.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={recalculate}>Recalculate</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function ReportDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <ReportDetailContent />
    </Suspense>
  );
}