import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JanSahaay · Your voice. Your opportunities.",
  description: "Discover opportunities and complete a sample application through a conversation in Kannada, Hindi or English.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
