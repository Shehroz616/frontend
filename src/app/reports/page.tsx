"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText, Trash2 } from "lucide-react";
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
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getErrorMessage } from "@/lib/axios";
import { formatDate, monthLabel } from "@/lib/format";
import { useReportStore } from "@/store/useReportStore";
import type { ReportListItem } from "@/types";

export default function ReportsPage() {
  const router = useRouter();
  const { reports, listLoading, listError, fetchReports, deleteReport } = useReportStore();
  const [toDelete, setToDelete] = useState<ReportListItem | null>(null);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  async function confirmDelete() {
    if (!toDelete) return;
    const target = toDelete;
    setToDelete(null);
    try {
      await deleteReport(target._id);
      toast.success("Report deleted");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  if (listError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-10">
          <p className="text-sm text-destructive">{listError}</p>
          <Button variant="outline" onClick={fetchReports}>
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (listLoading && reports.length === 0) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <FileText className="size-10 text-muted-foreground" />
          <div>
            <p className="font-medium">No reports yet</p>
            <p className="text-sm text-muted-foreground">Drop a fingerprint file on the dashboard to create one.</p>
          </div>
          <Link href="/" className={buttonVariants()}>
            Go to dashboard
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Report</TableHead>
              <TableHead>Month</TableHead>
              <TableHead>Employees</TableHead>
              <TableHead>Emails sent</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reports.map((r) => (
              <TableRow key={r._id} className="cursor-pointer" onClick={() => router.push(`/reports/${r._id}`)}>
                <TableCell>
                  <div className="font-medium">{r.title}</div>
                  {r.sourceFileName && <div className="text-xs text-muted-foreground">{r.sourceFileName}</div>}
                </TableCell>
                <TableCell>{monthLabel(r.month, r.year)}</TableCell>
                <TableCell>{r.employeeCount}</TableCell>
                <TableCell>
                  {r.emailsSent} / {r.employeeCount}
                </TableCell>
                <TableCell>{formatDate(r.createdAt)}</TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${r.title}`}
                    onClick={(e) => {
                      e.stopPropagation(); // don't open the row
                      setToDelete(r);
                    }}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this report?</AlertDialogTitle>
            <AlertDialogDescription>
              &quot;{toDelete?.title}&quot; will be removed. Emails that were already sent can&apos;t be
              unsent.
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
    </>
  );
}