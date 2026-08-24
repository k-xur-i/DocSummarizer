import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DocSummarizer - AI Document Summary Assistant",
  description:
    "Upload PDFs and images to generate structured, 3-tier summaries powered by Google Gemini.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full flex flex-col antialiased selection:bg-indigo-500/20 selection:text-indigo-600 dark:selection:text-indigo-400">
        {children}
      </body>
    </html>
  );
}
