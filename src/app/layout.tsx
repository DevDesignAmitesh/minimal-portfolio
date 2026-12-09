import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "next-themes";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const description =
  "Backend engineer who loves building real-time systems. Founding engineer at Macro Rides (EV ride-hailing). I build matching engines, multiplayer game servers and AI agents.";

const title = "Amitesh Singh · Backend Engineer · Real-time Systems";

// Share preview: a screenshot of the bento homepage (1200x630). Retake it when the design changes.
const ogImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Amitesh Singh: backend and real-time systems engineer. Bento portfolio with projects, experience and blogs.",
};

export const metadata: Metadata = {
  title: {
    default: title,
    template: "%s · Amitesh Singh",
  },
  description,
  metadataBase: new URL("https://www.amitesh.work"),
  // X's video CDN (video.twimg.com) answers 403 when the Referer is another site, which stops the
  // embedded tweet videos from playing. <video> has no per-element referrerpolicy, so it's page-wide.
  referrer: "no-referrer",
  openGraph: {
    title,
    description,
    type: "website",
    url: "/",
    siteName: "Amitesh Singh",
    locale: "en_IN",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    creator: "@Amitesh48256",
    images: [ogImage],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${jakarta.variable} antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
