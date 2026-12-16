"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getErrorMessage } from "@/lib/axios";
import { leaveFormSchema, type LeaveFormValues } from "@/schemas/leave.schema";
import { useEmployeeStore } from "@/store/useEmployeeStore";
import { useLeaveStore } from "@/store/useLeaveStore";
import type { Leave } from "@/types";

function LeaveForm({ leave, onDone }: { leave: Leave | null; onDone: () => void }) {
  const isEdit = !!leave;
  const employees = useEmployeeStore((s) => s.employees);
  const createLeave = useLeaveStore((s) => s.createLeave);
  const updateLeave = useLeaveStore((s) => s.updateLeave);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LeaveFormValues>({
    resolver: zodResolver(leaveFormSchema),
    defaultValues: {
      employee: leave?.employee?._id ?? "",
      startDate: leave?.startDate ?? "",
      endDate: leave && leave.endDate !== leave.startDate ? leave.endDate : "",
      note: leave?.note ?? "",
    },
  });

  async function onSubmit(values: LeaveFormValues) {
    try {
      if (leave) {
        await updateLeave(leave._id, {
          startDate: values.startDate,
          endDate: values.endDate || values.startDate,
          note: values.note,
        });
        toast.success("Leave updated");
      } else {
        await createLeave({
          employee: values.employee,
          startDate: values.startDate,
          endDate: values.endDate || undefined,
          note: values.note || undefined,
        });
        toast.success("Leave added and approved");
      }
      onDone();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  const options = employees.filter((e) => e.isActive || e._id === leave?.employee?._id);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="employee">Employee</Label>
        <select
          id="employee"
          disabled={isEdit}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50"
          {...register("employee")}
        >
          <option value="">Select employee…</option>
          {options.map((e) => (
            <option key={e._id} value={e._id}>
              {e.name} (ID {e.machineId})
            </option>
          ))}
        </select>
        {errors.employee && <p className="text-sm text-destructive">{errors.employee.message}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="startDate">First day</Label>
          <Input id="startDate" type="date" {...register("startDate")} />
          {errors.startDate && <p className="text-sm text-destructive">{errors.startDate.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="endDate">
            Last day <span className="text-muted-foreground">(optional)</span>
          </Label>
          <Input id="endDate" type="date" {...register("endDate")} />
          {errors.endDate ? (
            <p className="text-sm text-destructive">{errors.endDate.message}</p>
          ) : (
            <p className="text-xs text-muted-foreground">Leave empty for a single day.</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="note">
          Note <span className="text-muted-foreground">(optional)</span>
        </Label>
        <Input id="note" placeholder="e.g. told us by phone" {...register("note")} />
        {errors.note && <p className="text-sm text-destructive">{errors.note.message}</p>}
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          {isEdit ? "Save changes" : "Add leave"}
        </Button>
      </div>
    </form>
  );
}

export function LeaveFormDialog({
  open,
  onOpenChange,
  leave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leave: Leave | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{leave ? "Edit leave" : "Add leave"}</DialogTitle>
          <DialogDescription>
            Absent days inside this period become leave days when a report is calculated.
          </DialogDescription>
        </DialogHeader>
        {/* mounts fresh every time the dialog opens, so the form never shows stale values */}
        <LeaveForm leave={leave} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}