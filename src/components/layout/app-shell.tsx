"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { setUnauthorizedHandler } from "@/lib/axios";
import { useAuthStore } from "@/store/useAuthStore";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const status = useAuthStore((s) => s.status);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const isLogin = pathname === "/login";

  // if any request comes back "not signed in" (session expired, password changed elsewhere...)
  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (window.location.pathname !== "/login") window.location.assign("/login");
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    if (!isLogin && status === "loading") fetchMe();
  }, [isLogin, status, fetchMe]);

  useEffect(() => {
    if (!isLogin && status === "guest") router.replace("/login");
  }, [isLogin, status, router]);

  if (isLogin) return <>{children}</>;

  // never flash private pages before we know who is looking
  if (status !== "authed") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}