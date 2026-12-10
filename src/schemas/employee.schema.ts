import { z } from "zod";

export const employeeFormSchema = z.object({
  machineId: z.string().trim().min(1, "Machine ID is required"),
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  // optional: an empty string is allowed
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\+?[\d\s\-()]{7,20}$/.test(v), "Enter a valid phone number"),
  isActive: z.boolean(),
});

export type EmployeeFormValues = z.infer<typeof employeeFormSchema>;

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // matches the backend limit

// returns an error message, or null if the file is fine
export function validateImage(file: File): string | null {
  if (!IMAGE_TYPES.includes(file.type)) return "Only JPG, PNG or WebP images are allowed";
  if (file.size > MAX_IMAGE_SIZE) return "Image must be 2 MB or smaller";
  return null;
}