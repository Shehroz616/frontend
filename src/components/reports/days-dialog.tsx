"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/reports/status-badge";
import { formatDay } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { EmployeeReport } from "@/types";

export function DaysDialog({ record, onClose }: { record: EmployeeReport | null; onClose: () => void }) {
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