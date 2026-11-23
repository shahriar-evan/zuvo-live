import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import { I18nProvider } from "@/lib/i18n";
import { AuthProvider } from "@/lib/auth";
import { IncomingCall } from "@/components/IncomingCall";
import { LanguagePicker } from "@/components/LanguagePicker";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Zuvo Live — Go live, meet real, be you",
  description: "Live streaming and 1-on-1 video calls with new friends.",
};

export const viewport: Viewport = {
  themeColor: "#0b0718",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <I18nProvider>
          <AuthProvider>
            {children}
            <Suspense>
              <IncomingCall />
            </Suspense>
            <LanguagePicker />
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
