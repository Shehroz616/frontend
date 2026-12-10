"use client";

import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useEmployeeStore } from "@/store/useEmployeeStore";

export default function DashboardPage() {
  const employees = useEmployeeStore((s) => s.employees);
  const fetchEmployees = useEmployeeStore((s) => s.fetchEmployees);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardDescription>Employees</CardDescription>
          <CardTitle className="text-3xl">{employees.length}</CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Upload attendance file</CardTitle>
          <CardDescription>The Excel drop zone arrives in the next step.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Add your employees first, using the Machine IDs from the fingerprint export.
        </CardContent>
      </Card>
    </div>
  );
}