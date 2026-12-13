import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Anurag Kumar — Software & AI/ML Developer",
  description: "Anurag Kumar’s engineering portfolio. Explore projects in generative AI, computer vision and asynchronous network systems.",
  metadataBase: new URL("https://anuragair.me"),
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
