"use client";

import { BookOpenText, ChevronLeft, ChevronRight, Coins, Cpu, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { SidebarLabel } from "@/components/motion-primitives/sidebar-label";
import { BrandMark } from "@/components/brand-mark";
import { SidebarGradientBackground } from "@/components/effects/sidebar-gradient-background";

import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/feedback";
import { Avatar } from "@/components/ui/avatar";
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useCurrentUserQuery, useLogout } from "@/modules/auth/hooks/use-auth";
import { useAuthStore } from "@/store/authStore";
import { useUiStore } from "@/store/uiStore";

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chat", label: "Assistente", icon: Cpu },
  { href: "/devlog", label: "Devlog", icon: BookOpenText },
  { href: "/tokens", label: "Tokens", icon: Coins },
  { href: "/profile", label: "Perfil", icon: UserRound },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const authenticated = useAuthStore((state) => state.authenticated);
  const storedUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const endSession = useLogout();
  const [leaving, setLeaving] = useState(false);
  const currentUser = useCurrentUserQuery();
  const user = storedUser ?? currentUser.data;
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const toggleLabel = collapsed ? "Expandir menu" : "Recolher menu";
  const reduced = useReducedMotion();

  useEffect(() => {
    if (currentUser.data) setUser(currentUser.data);
  }, [currentUser.data, setUser]);

  useEffect(() => {
    // Sessão encerrada pela API (401). No logout, quem navega é o próprio useLogout.
    if (!authenticated && !leaving) router.replace("/login");
  }, [router, authenticated, leaving]);

  function logout() {
    setLeaving(true);
    void endSession();
  }

  return (
    <TooltipProvider delay={200}>
    <motion.div initial={false} animate={{ "--sidebar-width": collapsed ? "80px" : "256px" }}
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 32 }}
      className="min-h-screen bg-background text-foreground">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-background focus:p-3">Pular para o conteúdo</a>
      <aside aria-label="Menu lateral" className="fixed inset-y-0 left-0 z-30 hidden w-[var(--sidebar-width)] flex-col overflow-y-auto overflow-x-hidden border-r border-zinc-800 bg-zinc-950 px-3 py-5 md:flex">
        <SidebarGradientBackground />
        <div className="relative z-10 flex min-h-full flex-1 flex-col">
        <div className={cn("flex h-20 shrink-0 gap-3", collapsed ? "flex-col items-center justify-center" : "items-center justify-between")}>
          <Link href="/dashboard" aria-label="Patchnotes — Dashboard" className="flex h-11 min-w-0 items-center px-2">
            <BrandMark />
            <SidebarLabel collapsed={collapsed}><span className="font-pixel text-lg font-semibold text-zinc-50">patch<span className="text-lime-400">notes</span></span></SidebarLabel>
          </Link>
          <Tooltip label={toggleLabel}>
            <Button variant="ghost" size="icon" aria-label={toggleLabel} aria-expanded={!collapsed} aria-controls="desktop-navigation" onClick={toggleSidebar}>
              {collapsed ? <ChevronRight aria-hidden="true" /> : <ChevronLeft aria-hidden="true" />}
            </Button>
          </Tooltip>
        </div>
        <nav id="desktop-navigation" aria-label="Navegação principal" className="mb-6 mt-6 shrink-0 space-y-1">
          {!collapsed && <p aria-hidden="true" className="px-3 pb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-600">Projeto</p>}
          {navigation.map(({ href, label, icon: Icon }) => (
            <Tooltip key={href} label={label} enabled={collapsed}>
              <Link href={href} aria-label={label} aria-current={pathname === href ? "page" : undefined} className={cn("relative flex min-h-11 items-center rounded-md px-3 py-2 text-sm text-zinc-400 transition-colors hover:bg-zinc-900/80 hover:text-zinc-100", collapsed && "justify-center px-0", pathname === href && "bg-[linear-gradient(90deg,rgb(163_230_53/0.12),rgb(163_230_53/0.02))] text-lime-300 before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-lime-400 before:shadow-[0_0_10px_rgb(163_230_53/0.6)] hover:bg-[linear-gradient(90deg,rgb(163_230_53/0.14),rgb(163_230_53/0.03))] hover:text-lime-200")}>
                <Icon aria-hidden="true" className="size-5 shrink-0" /><SidebarLabel collapsed={collapsed}>{label}</SidebarLabel>
              </Link>
            </Tooltip>
          ))}
        </nav>
        <div className="mt-auto shrink-0 border-t border-zinc-800 pt-4">
          <div className={cn("flex items-center rounded-lg", !collapsed && "border border-zinc-800 bg-zinc-900/50 p-2", collapsed && "justify-center")}>
            <Avatar name={user?.name} src={user?.avatarUrl} />
            <SidebarLabel collapsed={collapsed}><span className="block truncate text-sm font-medium">{user?.name ?? (currentUser.isError ? "Conta indisponível" : "Carregando...")}</span><span className="block truncate text-xs text-zinc-500">{user?.email}</span></SidebarLabel>
          </div>
          <Tooltip label="Sair" enabled={collapsed}>
            <Button variant="ghost" aria-label="Sair da conta" className={cn("mt-3 w-full gap-0 text-zinc-400", !collapsed && "justify-start")} onClick={logout}><LogOut aria-hidden="true" /><SidebarLabel collapsed={collapsed}>Sair</SidebarLabel></Button>
          </Tooltip>
        </div>
        </div>
      </aside>
      <div className="md:pl-[var(--sidebar-width)]">
        <header className="sticky top-0 z-20 flex border-b border-zinc-800 bg-background/90 px-2 py-2 backdrop-blur-md md:hidden">
          <nav aria-label="Navegação principal" className="flex w-full items-center justify-around gap-1">
            {navigation.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={cn("flex min-h-11 min-w-0 flex-col items-center gap-1 rounded-lg px-1 py-2 text-[10px] text-zinc-500", pathname === href && "bg-lime-400/10 text-lime-300")}><Icon aria-hidden="true" className="size-5" />{label}</Link>
            ))}
            <Button variant="ghost" aria-label="Sair da conta" onClick={logout} className="h-auto min-h-11 flex-col gap-1 px-2 py-2 text-[10px] text-zinc-400"><LogOut aria-hidden="true" className="size-5" />Sair</Button>
          </nav>
        </header>
        <main id="main-content" tabIndex={-1} className="mx-auto min-w-0 max-w-6xl px-4 py-8 outline-none sm:px-6 lg:px-8">
          {currentUser.isError && <div className="mb-6"><ErrorState message="Não foi possível atualizar os dados da sua conta." pending={currentUser.isFetching} retry={() => void currentUser.refetch()} /></div>}
          {children}
        </main>
      </div>
    </motion.div>
    </TooltipProvider>
  );
}
