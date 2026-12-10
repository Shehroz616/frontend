import { z } from "zod";

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a valid time");

export const settingsFormSchema = z
  .object({
    lateAfter: time,
    shortLeaveArrivalFrom: time,
    shortLeaveArrivalUntil: time,
    earlyCheckoutBefore: time,
    checkoutOnlyCutoff: time,
    weeklyOffDays: z.array(z.number().int().min(0).max(6)),
  })
  // zero-padded HH:mm strings compare correctly as plain text
  .refine((s) => s.lateAfter <= s.shortLeaveArrivalFrom, {
    message: "Must be at or after the late time",
    path: ["shortLeaveArrivalFrom"],
  })
  .refine((s) => s.shortLeaveArrivalFrom < s.shortLeaveArrivalUntil, {
    message: "Must be later than the start",
    path: ["shortLeaveArrivalUntil"],
  });

export type SettingsFormValues = z.infer<typeof settingsFormSchema>;