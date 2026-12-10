"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { EmployeeForm } from "@/components/employees/employee-form";
import { Skeleton } from "@/components/ui/skeleton";
import { api, getErrorMessage } from "@/lib/axios";
import type { Employee } from "@/types";

function EditEmployeeContent() {
  const { id } = useParams<{ id: string }>();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get<Employee>(`/employees/${id}`)
      .then((res) => !cancelled && setEmployee(res.data))
      .catch((err) => !cancelled && setError(getErrorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!employee) return <Skeleton className="mx-auto h-96 max-w-2xl" />;
  return <EmployeeForm employee={employee} />;
}

export default function EditEmployeePage() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-2xl" />}>
      <EditEmployeeContent />
    </Suspense>
  );
}