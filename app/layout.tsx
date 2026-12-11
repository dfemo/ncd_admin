import type { Metadata } from "next";
import { Mona_Sans } from "next/font/google";
import { AuthProvider } from "@/lib/auth";
import "./globals.css";

const mona = Mona_Sans({ variable: "--font-mona", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Admin Dashboard", template: "%s · NCD Youth Admin" },
  description: "New Covenant District Youth operations dashboard",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${mona.variable} h-full antialiased`}>
      <body className="min-h-full">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
