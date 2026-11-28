import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Project Dawn — Task Helper & Idea Studio",
  description:
    "AI training task workflow helper for drafting, organizing, and copying Project Dawn task ideas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-white text-[#1f2937] flex flex-col">
        {children}
      </body>
    </html>
  );
}
