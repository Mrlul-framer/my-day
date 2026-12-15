import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "./globals.css";

const themeScript = `(function(){try{var raw=localStorage.getItem("myday-state-v1");var state=raw?(JSON.parse(raw).state||{}):{};var root=document.documentElement;var dark=window.matchMedia("(prefers-color-scheme: dark)").matches;root.dataset.theme=state.theme||(dark?"dark":"light");var nav=(navigator.language||"").toLowerCase().indexOf("ru")===0?"ru":"en";root.lang=state.language||nav}catch(e){document.documentElement.dataset.theme="light"}})();`;

export const metadata: Metadata = {
  title: "My Day",
  description:
    "A personal dashboard with habits, a calendar, real news picked for your interests, and a few entertainment extras.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
