import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Student AI Hub — Placement Prep Powered by AI",
  description:
    "Ace your campus placements with AI-powered flashcards, an interview coach chatbot, note storage, and curated placement datasets. Built with Hugging Face, Groq, and Supabase.",
  keywords: ["placement preparation", "AI-powered flashcards", "interview coach", "campus placement", "student AI"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
