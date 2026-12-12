import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Anurag Singh | Software Developer",
  description: "Explore Anurag Singh’s C++ load balancer, collaborative notes app, and interactive Three.js portfolio.",
  metadataBase: new URL("https://anuragair.me"),
  openGraph: { title: "Anurag Singh | Software Developer", description: "Network systems, web applications, and interactive graphics by Anurag Singh.", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
