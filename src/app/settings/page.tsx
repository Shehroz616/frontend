"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RulesForm } from "@/components/settings/rules-form";
import { useSettingsStore } from "@/store/useSettingsStore";

export default function SettingsPage() {
  const { settings, error, fetchSettings } = useSettingsStore();

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return (
    <div className="mx-auto max-w-3xl">
      {error ? (
        <div className="space-y-3">
          <p className="text-sm text-destructive">{error}</p>
          <Button variant="outline" onClick={fetchSettings}>
            Try again
          </Button>
        </div>
      ) : !settings ? (
        <div className="space-y-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : (
        // key remounts the form with fresh defaults after a reset
        <RulesForm key={settings.updatedAt} settings={settings} />
      )}
    </div>
  );
}