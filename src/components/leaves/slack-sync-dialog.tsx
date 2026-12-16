"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatDay } from "@/lib/format";
import type { SlackSyncResult } from "@/types";

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function SlackSyncDialog({ result, onClose }: { result: SlackSyncResult | null; onClose: () => void }) {
  return (
    <Dialog open={!!result} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Slack sync finished</DialogTitle>
          <DialogDescription>Read {plural(result?.scanned ?? 0, "message")} from the leave channel.</DialogDescription>
        </DialogHeader>

        {result && (
          <div className="space-y-4 text-sm">
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>{plural(result.imported, "new leave")}</strong> added as <em>pending</em>
                {result.imported > 0 && " — review them in the list"}
              </li>
              {result.alreadyImported > 0 && <li>{plural(result.alreadyImported, "leave")} imported before (left as they are)</li>}
              {result.alreadyCovered > 0 && <li>{plural(result.alreadyCovered, "leave")} already covered by an existing leave</li>}
              <li>{plural(result.ignored, "message")} ignored (normal chat, not about leave)</li>
            </ul>

            {result.skipped.length > 0 ? (
              <div>
                <p className="mb-2 font-medium">Needs your attention ({result.skipped.length})</p>
                <div className="max-h-64 space-y-2 overflow-y-auto rounded-md border p-3">
                  {result.skipped.map((s, i) => (
                    <div key={i} className="border-b pb-2 last:border-b-0 last:pb-0">
                      <div className="text-xs text-muted-foreground">Posted {formatDay(s.postedOn)}</div>
                      <div>“{s.text}”</div>
                      <div className="text-xs text-amber-700 dark:text-amber-400">{s.reason}</div>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  These were not imported. Add them by hand with <strong>Add leave</strong> if they should count.
                </p>
              </div>
            ) : (
              <p className="text-muted-foreground">Nothing was skipped.</p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}