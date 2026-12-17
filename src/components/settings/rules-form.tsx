"use client";

import { useState } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getErrorMessage } from "@/lib/axios";
import { WEEKDAYS } from "@/lib/format";
import { settingsFormSchema, type SettingsFormValues } from "@/schemas/settings.schema";
import { useSettingsStore } from "@/store/useSettingsStore";
import type { Settings } from "@/types";

function TimeField({
  id,
  label,
  hint,
  error,
  registration,
}: {
  id: string;
  label: string;
  hint: string;
  error?: string;
  registration: UseFormRegisterReturn;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type="time" className="max-w-40" {...registration} />
      {error ? <p className="text-sm text-destructive">{error}</p> : <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function NumberField({
  id,
  label,
  hint,
  error,
  registration,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  registration: UseFormRegisterReturn;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type="number" min={0} step="any" className="max-w-32" {...registration} />
      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

export function RulesForm({ settings }: { settings: Settings }) {
  const saveSettings = useSettingsStore((s) => s.saveSettings);
  const resetSettings = useSettingsStore((s) => s.resetSettings);
  const [resetOpen, setResetOpen] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      lateAfter: settings.lateAfter,
      shortLeaveArrivalFrom: settings.shortLeaveArrivalFrom,
      shortLeaveArrivalUntil: settings.shortLeaveArrivalUntil,
      earlyCheckoutBefore: settings.earlyCheckoutBefore,
      checkoutOnlyCutoff: settings.checkoutOnlyCutoff,
      weeklyOffDays: settings.weeklyOffDays,
      credits: settings.credits,
    },
  });
  const offDays = watch("weeklyOffDays");

  function toggleDay(day: number) {
    const next = offDays.includes(day) ? offDays.filter((d) => d !== day) : [...offDays, day].sort();
    setValue("weeklyOffDays", next, { shouldDirty: true });
  }

  async function onSubmit(values: SettingsFormValues) {
    try {
      await saveSettings(values);
      toast.success("Rules saved. They apply to reports you generate from now on.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  async function confirmReset() {
    setResetOpen(false);
    try {
      await resetSettings(); // the page re-mounts this form with the defaults
      toast.success("Rules reset to defaults");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Late arrival</CardTitle>
            <CardDescription>Check-in after this time counts as late.</CardDescription>
          </CardHeader>
          <CardContent>
            <TimeField
              id="lateAfter"
              label="Late after"
              hint="Arriving exactly at this time is still on time."
              error={errors.lateAfter?.message}
              registration={register("lateAfter")}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Short leave</CardTitle>
            <CardDescription>
              Arriving inside the window, or leaving before the checkout time, counts as a short leave.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <TimeField
              id="shortLeaveArrivalFrom"
              label="Arrival window starts after"
              hint="e.g. 10:30"
              error={errors.shortLeaveArrivalFrom?.message}
              registration={register("shortLeaveArrivalFrom")}
            />
            <TimeField
              id="shortLeaveArrivalUntil"
              label="Arrival window ends before"
              hint="e.g. 13:00"
              error={errors.shortLeaveArrivalUntil?.message}
              registration={register("shortLeaveArrivalUntil")}
            />
            <TimeField
              id="earlyCheckoutBefore"
              label="Leaving before"
              hint="e.g. 16:30"
              error={errors.earlyCheckoutBefore?.message}
              registration={register("earlyCheckoutBefore")}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Missing punches (warning)</CardTitle>
            <CardDescription>
              When a day has only one punch, this time decides what it was. A single punch at or after it is
              treated as a check-out (missing check-in); earlier, as a check-in (missing check-out). Either
              way the day gets a warning.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TimeField
              id="checkoutOnlyCutoff"
              label="Lone punch counts as check-out from"
              hint="e.g. 12:00"
              error={errors.checkoutOnlyCutoff?.message}
              registration={register("checkoutOnlyCutoff")}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weekly off days</CardTitle>
            <CardDescription>These days are never counted as absent.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((label, day) => (
                <Button
                  key={day}
                  type="button"
                  size="sm"
                  variant={offDays.includes(day) ? "default" : "outline"}
                  onClick={() => toggleDay(day)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Credits</CardTitle>
            <CardDescription>
              Every employee gets this many credits each month. Each late, short-leave or absent day deducts
              credits. A negative balance means they are over the limit.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <NumberField
              id="credits-total"
              label="Credits per month"
              error={errors.credits?.total?.message}
              registration={register("credits.total", { valueAsNumber: true })}
            />
            <NumberField
              id="credits-late"
              label="Deduct per late day"
              error={errors.credits?.late?.message}
              registration={register("credits.late", { valueAsNumber: true })}
            />
            <NumberField
              id="credits-short-leave"
              label="Deduct per short leave"
              error={errors.credits?.shortLeave?.message}
              registration={register("credits.shortLeave", { valueAsNumber: true })}
            />
            <NumberField
              id="credits-absent"
              label="Deduct per absent day"
              error={errors.credits?.absent?.message}
              registration={register("credits.absent", { valueAsNumber: true })}
            />
            <NumberField
              id="credits-leave"
              label="Deduct per leave day"
              error={errors.credits?.leave?.message}
              registration={register("credits.leave", { valueAsNumber: true })}
            />
            <NumberField
              id="credits-no-report"
              label="Deduct per missing daily report"
              error={errors.credits?.noReport?.message}
              registration={register("credits.noReport", { valueAsNumber: true })}
            />
            <NumberField
              id="credits-warning"
              label="Deduct per warning"
              hint="0 = no deduction"
              error={errors.credits?.warning?.message}
              registration={register("credits.warning", { valueAsNumber: true })}
            />
          </CardContent>
        </Card>

        <div className="flex items-center justify-between">
          <Button type="button" variant="outline" onClick={() => setResetOpen(true)}>
            Reset to defaults
          </Button>
          <Button type="submit" disabled={isSubmitting || !isDirty}>
            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
            Save rules
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Changes only affect reports generated after saving. To apply new rules to a month you already
          uploaded, delete that report and upload the file again.
        </p>
      </form>

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset all rules?</AlertDialogTitle>
            <AlertDialogDescription>
              This restores the defaults: late after 09:05, short leave 10:30–13:00 or before 16:30, weekends off.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmReset}>Reset</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}