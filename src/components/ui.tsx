"use client";

import type { LucideIcon } from "lucide-react";
import { useId, type ReactNode } from "react";
import { useI18n } from "@/lib/useI18n";
import { useToastStore } from "@/store/toast";

export type TileKind =
  | "profile"
  | "calendar"
  | "habits"
  | "news"
  | "horoscope"
  | "tarot"
  | "dice"
  | "adapt";

const TILE_CLASS: Record<TileKind, string> = {
  profile: "tile-profile",
  calendar: "tile-calendar",
  habits: "tile-habits",
  news: "tile-news",
  horoscope: "tile-horoscope",
  tarot: "tile-tarot",
  dice: "tile-dice",
  adapt: "tile-adapt",
};

type TileProps = {
  kind: TileKind;
  title: string;
  icon: LucideIcon;
  entertainment?: boolean;
  actions?: ReactNode;
  children: ReactNode;
};

export function Tile({ kind, title, icon: Icon, entertainment, actions, children }: TileProps) {
  const headingId = useId();
  const { t } = useI18n();
  return (
    <section className={`tile ${TILE_CLASS[kind]}`} aria-labelledby={headingId}>
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Icon size={22} strokeWidth={2.25} aria-hidden="true" className="flex-none" />
          <h2 id={headingId} className="text-xl font-extrabold tracking-tight first-letter:uppercase">
            {title}
          </h2>
          {entertainment ? <span className="chip">{t.common.entertainment}</span> : null}
        </div>
        {actions}
      </header>
      {children}
    </section>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="t-muted text-sm leading-relaxed">{children}</p>;
}

export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4 lg:bottom-6"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="rounded-full bg-page-ink px-4 py-2 text-sm font-semibold text-page shadow-lg"
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}

export function formatSigned(value: number): string {
  const fixed = Math.abs(value).toFixed(2);
  if (value > 0) return `+${fixed}`;
  if (value < 0) return `-${fixed}`;
  return fixed;
}
