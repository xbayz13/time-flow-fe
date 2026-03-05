import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const dmSans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Time Flow — AI-Powered Dynamic Time Blocker",
  description: "Schedule management with NLP, conflict detection, burnout prevention, and optimization.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${dmSans.variable} ${jetbrainsMono.variable} font-sans antialiased bg-[#0c0c0f] text-zinc-100 min-h-screen`}
      >
        <AuthProvider>
          {children}
          <Toaster
            theme="dark"
            richColors
            position="top-right"
            toastOptions={{ duration: 4000 }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
