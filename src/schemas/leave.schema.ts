import { z } from "zod";

export const leaveFormSchema = z
  .object({
    employee: z.string().min(1, "Choose an employee"),
    startDate: z.string().min(1, "Choose a start date"),
    endDate: z.string(), // empty = a single day
    note: z.string().trim().max(300, "Keep it under 300 characters"),
  })
  .refine((v) => !v.endDate || v.endDate >= v.startDate, {
    message: "End date can't be before the start date",
    path: ["endDate"],
  });

export type LeaveFormValues = z.infer<typeof leaveFormSchema>;