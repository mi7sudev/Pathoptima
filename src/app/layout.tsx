import type { Metadata } from "next";
import { Geist, Geist_Mono, Lora } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/shared/theme-provider";
// ⚠️ TEMPORARY BUILD BREAKER — remove this line to restore the build.
// See src/lib/__build_breaker.ts for details and restore instructions.
import "@/lib/__build_breaker";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const loraSerif = Lora({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "PathOptima · College Program Guidance for Senior High School",
  description:
    "PathOptima helps Filipino senior high school students identify college programs that match their track, subjects, and strengths — aligned with CHED-recognized degree programs.",
  keywords: [
    "PathOptima",
    "College Program",
    "Decision Tree",
    "Machine Learning",
    "SHS Track",
    "Recommendation System",
  ],
  authors: [{ name: "PathOptima Team" }],
  icons: {
    icon: [{ url: "/logo.png", type: "image/png", sizes: "2400x2400" }],
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${loraSerif.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
        <Toaster />
      </body>
    </html>
  );
}
