"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { FileSpreadsheet, Loader2, UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/lib/axios";
import { useReportStore } from "@/store/useReportStore";

export function FileDropzone() {
  const router = useRouter();
  const uploadReport = useReportStore((s) => s.uploadReport);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const onDrop = useCallback(
    async (accepted: File[]) => {
      const file = accepted[0];
      if (!file) return;
      setFileName(file.name);
      setUploading(true);
      try {
        const report = await uploadReport(file);
        toast.success("Report generated");
        router.push(`/reports/${report._id}`);
      } catch (err) {
        toast.error(getErrorMessage(err));
        setUploading(false);
      }
    },
    [uploadReport, router]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected: () => toast.error("Please use the .xls or .xlsx file exported by the fingerprint machine"),
    accept: {
      "application/vnd.ms-excel": [".xls"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
    },
    multiple: false,
    maxFiles: 1,
    disabled: uploading,
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed px-6 py-14 text-center transition-colors",
        isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50",
        uploading && "pointer-events-none opacity-70"
      )}
    >
      <input {...getInputProps()} />
      {uploading ? (
        <>
          <Loader2 className="size-10 animate-spin text-muted-foreground" />
          <p className="font-medium">Generating report from {fileName}…</p>
        </>
      ) : (
        <>
          {isDragActive ? (
            <FileSpreadsheet className="size-10 text-primary" />
          ) : (
            <UploadCloud className="size-10 text-muted-foreground" />
          )}
          <div>
            <p className="font-medium">
              {isDragActive ? "Drop the file to generate the report" : "Drop the fingerprint Excel file here"}
            </p>
            <p className="text-sm text-muted-foreground">or click to browse (.xls or .xlsx, one month per file)</p>
          </div>
        </>
      )}
    </div>
  );
}