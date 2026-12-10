import axios from "axios";
import { api, getErrorMessage } from "@/lib/axios";

async function blobErrorMessage(err: unknown): Promise<string> {
  if (axios.isAxiosError(err) && err.response?.data instanceof Blob) {
    try {
      const body = JSON.parse(await err.response.data.text());
      if (typeof body.message === "string") return body.message;
    } catch {
      /* not JSON, fall through */
    }
  }
  return getErrorMessage(err);
}

export async function downloadFile(path: string, filename: string) {
  try {
    const { data } = await api.get<Blob>(path, { responseType: "blob" });
    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (err) {
    throw new Error(await blobErrorMessage(err));
  }
}