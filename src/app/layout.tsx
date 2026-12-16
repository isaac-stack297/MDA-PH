import type { Metadata, Viewport } from "next";
import { site } from "@/lib/content";
import "@fontsource/fraunces/latin-600.css";
import "@fontsource/fraunces/latin-700.css";
import "./globals.css";


export const metadata: Metadata = {
  title: { default: site.name, template: `%s | ${site.short}` },
  description: "News, culture and community life of the Mwaghavul people in Port Harcourt.",
};
export const viewport: Viewport = { themeColor: "#12402b", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        {children}
      </body>
    </html>
  );
}
