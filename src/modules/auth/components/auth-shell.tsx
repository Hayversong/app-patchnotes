"use client";

import Link from "next/link";

import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { motion, useReducedMotion } from "motion/react";
import { AnimatedBackground } from "./animated-background";
import { AuthItem, AuthStagger } from "./auth-motion";
import { AuthShowcase } from "./auth-showcase";
import { BrandLockup } from "@/components/brand-mark";
import { PixelField } from "@/components/pixel-field";

export function AuthShell({
  title,
  description,
  footer,
  children,
}: {
  title: string;
  description: string;
  footer: { text: string; label: string; href: string };
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <main className="relative grid min-h-screen lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <section aria-label="Sobre o Patchnotes" className="relative hidden overflow-hidden border-r border-zinc-800/80 lg:block">
        <AnimatedBackground />
        <PixelField className="absolute inset-x-0 bottom-0 h-[58%] w-full opacity-60 [mask-image:linear-gradient(to_top,black_35%,transparent)]" />
        <div aria-hidden="true" className="scanlines absolute inset-0 opacity-50" />
        <Link href="/" aria-label="Patchnotes" className="absolute left-10 top-10 z-10 xl:left-16"><BrandLockup /></Link>
        <div className="relative z-10 h-full"><AuthShowcase /></div>
      </section>
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-10 sm:px-8">
        <PixelField seed={23} cols={34} rows={14} className="absolute inset-x-0 bottom-0 h-40 w-full opacity-70 [mask-image:linear-gradient(to_top,black_30%,transparent)] lg:hidden" />
        <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 lg:hidden">
          <Link href="/" aria-label="Patchnotes" className="block w-fit"><BrandLockup /></Link>
          <p className="mt-4 text-balance font-pixel text-2xl font-semibold leading-snug text-zinc-100">Cada sessão de dev vira uma <span className="text-lime-400">nota de atualização</span>.</p>
        </div>
        <motion.div initial={reduced ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 25 }} className="will-change-[opacity,transform]">
          <Card className="border-zinc-800 bg-zinc-950/90 backdrop-blur-sm">
            <AuthStagger>
              <CardHeader><AuthItem><h1 className="font-pixel text-3xl font-semibold tracking-wide text-zinc-50">{title}</h1></AuthItem><AuthItem><CardDescription>{description}</CardDescription></AuthItem></CardHeader>
              <CardContent>{children}</CardContent>
            </AuthStagger>
          </Card>
        </motion.div>
        <motion.p initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 0.2, delay: reduced ? 0 : 0.24 }} className="mt-5 text-center text-sm text-zinc-400">
          {footer.text}{" "}
          {/* Sem isto, o mousedown tira o foco do campo ativo, a validação "onTouched" exibe um erro,
              o layout desce e o mouseup cai fora do link: o primeiro clique não navegava. */}
          <Link className="font-medium text-lime-400 hover:text-lime-300" href={footer.href} onMouseDown={(event) => event.preventDefault()}>
            {footer.label}
          </Link>
        </motion.p>
        </div>
      </div>
    </main>
  );
}
