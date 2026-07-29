import type { Metadata } from "next";
import { Anek_Malayalam } from "next/font/google";
import "./globals.css";

const anek = Anek_Malayalam({
  variable: "--font-anek",
  subsets: ["latin", "malayalam"],
});

import { ThemeProvider } from '@/components/ThemeProvider'

export const metadata: Metadata = {
  title: "Campus Journal",
  description: "A premium modern digital magazine.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anek.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
