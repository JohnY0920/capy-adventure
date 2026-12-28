import type { Metadata, Viewport } from "next";
import { Baloo_2 } from "next/font/google";
import "./globals.css";

const baloo = Baloo_2({ variable: "--font-baloo", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Capybara Adventure",
  description: "Play the piano, do jobs around the pond, and unlock secret capybaras alone or with a friend.",
};

export const viewport: Viewport = {
  themeColor: "#7fd3e6",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${baloo.variable} h-full antialiased`}>
      <head>
        <meta property="og:title" content="Capybara Adventure" />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
