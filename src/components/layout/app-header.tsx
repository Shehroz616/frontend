"use client";

import { usePathname } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

const titles: [string, string][] = [
  ["/employees", "Employees"],
  ["/reports", "Reports"],
  ["/settings", "Settings"],
  ["/leaves", "Leaves"],
  ["/account", "Account"]
];

export function AppHeader() {
  const pathname = usePathname();
  const title = titles.find(([href]) => pathname.startsWith(href))?.[1] ?? "Dashboard";

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger />
      <Separator orientation="vertical" className="mr-2 h-4" />
      <h1 className="text-sm font-medium">{title}</h1>
    </header>
  );
}