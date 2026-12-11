import { ClerkProvider } from "@clerk/nextjs";
import { ui } from "@clerk/ui";
import { dark } from "@clerk/ui/themes";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Phantom AI",
  description: "Real-time collaborative system design workspace",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ClerkProvider
          ui={ui}
          appearance={{
            theme: dark,
            variables: {
              colorPrimary: "var(--accent-primary)",
              colorPrimaryForeground: "var(--bg-base)",
              colorDanger: "var(--state-error)",
              colorSuccess: "var(--state-success)",
              colorWarning: "var(--state-warning)",
              colorNeutral: "var(--text-primary)",
              colorForeground: "var(--text-primary)",
              colorMuted: "var(--bg-subtle)",
              colorMutedForeground: "var(--text-muted)",
              colorBackground: "var(--bg-elevated)",
              colorInput: "var(--bg-subtle)",
              colorInputForeground: "var(--text-primary)",
              colorBorder: "var(--border-default)",
              colorRing: "var(--accent-primary)",
              colorShadow: "var(--bg-base)",
              colorModalBackdrop:
                "color-mix(in srgb, var(--bg-base) 73%, transparent)",
              colorShimmer:
                "color-mix(in srgb, var(--text-primary) 36%, transparent)",
              fontFamily:
                '"Geist", "Geist Fallback", ui-sans-serif, system-ui, sans-serif',
              fontFamilyMono:
                '"Geist Mono", "Geist Mono Fallback", ui-monospace, "SFMono-Regular", monospace',
              borderRadius: "var(--radius-lg)",
            },
          }}
        >
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
