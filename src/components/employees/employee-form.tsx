"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Camera, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { fileUrl, getErrorMessage } from "@/lib/axios";
import { getInitials } from "@/lib/utils";
import { employeeFormSchema, validateImage, type EmployeeFormValues } from "@/schemas/employee.schema";
import { useEmployeeStore } from "@/store/useEmployeeStore";
import type { Employee } from "@/types";

export function EmployeeForm({ employee }: { employee?: Employee }) {
  const router = useRouter();
  const isEdit = !!employee;
  const createEmployee = useEmployeeStore((s) => s.createEmployee);
  const updateEmployee = useEmployeeStore((s) => s.updateEmployee);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeFormSchema),
    defaultValues: {
      machineId: employee?.machineId ?? "",
      name: employee?.name ?? "",
      email: employee?.email ?? "",
      phone: employee?.phone ?? "",
      isActive: employee?.isActive ?? true,
    },
  });
  const isActive = watch("isActive");

  // photo state lives outside react-hook-form (file inputs don't fit it well)
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    e.target.value = ""; // lets the same file be picked again
    if (!picked) return;
    const error = validateImage(picked);
    setImageError(error);
    if (!error) setFile(picked);
  }

  async function onSubmit(values: EmployeeFormValues) {
    const formData = new FormData();
    formData.append("machineId", values.machineId);
    formData.append("name", values.name);
    formData.append("email", values.email);
    formData.append("phone", values.phone); // empty string clears/ignores the phone
    if (isEdit) formData.append("isActive", String(values.isActive));
    if (file) formData.append("image", file);

    try {
      if (isEdit) await updateEmployee(employee._id, formData);
      else await createEmployee(formData);
      toast.success(isEdit ? "Employee updated" : "Employee added");
      router.push("/employees");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  const shownImage = preview ?? fileUrl(employee?.image);
  const nameValue = watch("name");

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle>{isEdit ? "Edit employee" : "Add employee"}</CardTitle>
        <CardDescription>
          {isEdit
            ? "Update this employee's details."
            : "Add someone so their fingerprint records can be matched to them."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
          {/* Photo */}
          <div className="flex items-center gap-4">
            <Avatar className="size-20">
              <AvatarImage src={shownImage} alt="Employee photo" className="object-cover" />
              <AvatarFallback className="text-lg">{getInitials(nameValue || "?")}</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={onPickFile}
              />
              <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
                <Camera className="size-4" />
                {shownImage ? "Change photo" : "Upload photo"}
              </Button>
              <p className="text-xs text-muted-foreground">JPG, PNG or WebP, up to 2 MB.</p>
              {imageError && <p className="text-sm text-destructive">{imageError}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" placeholder="e.g. Huma Khan" {...register("name")} />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="machineId">Machine ID</Label>
              <Input id="machineId" placeholder="e.g. 12" {...register("machineId")} />
              {errors.machineId ? (
                <p className="text-sm text-destructive">{errors.machineId.message}</p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  The number in the &quot;Employee ID&quot; column of the fingerprint export.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Company email</Label>
              <Input id="email" type="email" placeholder="name@company.com" {...register("email")} />
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">
                Company phone <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Input id="phone" type="tel" placeholder="+92 300 1234567" {...register("phone")} />
              {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
            </div>
          </div>

          {isEdit && (
            <div className="flex items-center justify-between rounded-md border p-4">
              <div>
                <Label htmlFor="isActive">Active</Label>
                <p className="text-xs text-muted-foreground">
                  Inactive employees are left out of new reports and emails.
                </p>
              </div>
              <Switch
                id="isActive"
                checked={isActive}
                onCheckedChange={(checked) => setValue("isActive", checked)}
              />
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.push("/employees")}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              {isEdit ? "Save changes" : "Add employee"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}