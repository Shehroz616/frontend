"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/reports/status-badge";
import { api, getErrorMessage } from "@/lib/axios";
import { formatDay } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { EmployeeReport } from "@/types";

export function DaysDialog({ record, onClose }: { record: EmployeeReport | null; onClose: () => void }) {
  const [marked, setMarked] = useState<Set<string>>(new Set());

  async function markSubmitted(date: string) {
    if (!record) return;
    try {
      await api.post("/report-posts", { employee: record.employee, date });
      setMarked((prev) => new Set(prev).add(`${record.employee}|${date}`));
      toast.success("Marked as submitted. Click Recalculate on the report to apply it.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <Dialog open={!!record} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{record?.name}</DialogTitle>
          <DialogDescription>Day-by-day attendance (Machine ID {record?.machineId})</DialogDescription>
        </DialogHeader>
        {record && (
          <div className="max-h-[60vh] overflow-y-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Check-in</TableHead>
                  <TableHead>Check-out</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {record.days.map((d) => {
                  const off = d.statuses.includes("off");
                  const alreadyMarked = marked.has(`${record.employee}|${d.date}`);
                  return (
                    <TableRow key={d.date} className={cn(off && "text-muted-foreground")}>
                      <TableCell className="whitespace-nowrap">{formatDay(d.date)}</TableCell>
                      <TableCell>{d.checkIn ?? "—"}</TableCell>
                      <TableCell>{d.checkOut ?? "—"}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-1">
                          {d.statuses.map((s) => (
                            <StatusBadge key={s} status={s} />
                          ))}
                          {d.note && <span className="text-xs text-muted-foreground">{d.note}</span>}
                          {d.statuses.includes("no_report") &&
                            (alreadyMarked ? (
                              <span className="flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
                                <Check className="size-3" /> Marked, recalculate to apply
                              </span>
                            ) : (
                              <Button variant="outline" size="sm" className="h-6 px-2 text-xs" onClick={() => markSubmitted(d.date)}>
                                Mark submitted
                              </Button>
                            ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}