"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileDropzone } from "@/components/dashboard/file-dropzone";
import { monthLabel, formatDate } from "@/lib/format";
import { useEmployeeStore } from "@/store/useEmployeeStore";
import { useReportStore } from "@/store/useReportStore";

export default function DashboardPage() {
  const router = useRouter();
  const employees = useEmployeeStore((s) => s.employees);
  const fetchEmployees = useEmployeeStore((s) => s.fetchEmployees);
  const reports = useReportStore((s) => s.reports);
  const fetchReports = useReportStore((s) => s.fetchReports);
  const [employeesLoaded, setEmployeesLoaded] = useState(false);

  useEffect(() => {
    fetchEmployees().then(() => setEmployeesLoaded(true));
    fetchReports();
  }, [fetchEmployees, fetchReports]);

  const activeCount = employees.filter((e) => e.isActive).length;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {employeesLoaded && employees.length === 0 && (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
          You haven&apos;t added any employees yet, so every row in the Excel file would be unmatched.{" "}
          <Link href="/employees/new" className="font-medium underline">
            Add employees first
          </Link>
          .
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Generate monthly report</CardTitle>
          <CardDescription>
            Drop the Excel file from the fingerprint machine. The report is created straight away using your
            current rules.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FileDropzone />
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Active employees</CardDescription>
            <CardTitle className="text-3xl">{activeCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Reports generated</CardDescription>
            <CardTitle className="text-3xl">{reports.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Rules</CardDescription>
            <CardTitle className="text-base">
              <Link href="/settings" className={buttonVariants({ variant: "outline", size: "sm" })}>
                Edit rules
              </Link>
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {reports.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent reports</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {reports.slice(0, 5).map((r) => (
              <button
                key={r._id}
                onClick={() => router.push(`/reports/${r._id}`)}
                className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
              >
                <span className="font-medium">{monthLabel(r.month, r.year)}</span>
                <span className="text-muted-foreground">
                  {r.emailsSent}/{r.employeeCount} emailed · {formatDate(r.createdAt)}
                </span>
              </button>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}