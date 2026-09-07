import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Anurag — Engineer of Digital Ecosystems",
  description: "Independent developer and engineer building resilient, thoughtful digital systems.",
  metadataBase: new URL("https://anurag.dev"),
  openGraph: { title: "Anurag — Engineer of Digital Ecosystems", description: "Technology, designed with the intelligence of the natural world.", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
