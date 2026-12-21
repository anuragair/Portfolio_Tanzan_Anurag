import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Anurag — Software & AI/ML Developer",
  description:
    "Explore Anurag’s software and AI projects, from a Gemini codebase explorer to a C++ load balancer with an interactive routing demo.",
  metadataBase: new URL("https://anuragair.me"),
  openGraph: {
    title: "Anurag — Software & AI Developer",
    description: "Explore RepoBrain, Face Recognizer, and a hands-on TCP routing demo.",
    url: "/",
    images: [
      {
        url: "/marks/runner.webp",
        width: 1254,
        height: 1254,
        alt: "The workshop mascot sprinting with a laptop",
      },
    ],
  },
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/fonts/anton.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
