import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeBodyClass } from "@/components/ThemeBodyClass";
import { AchievementProvider } from "@/contexts/AchievementContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { SoundProvider } from "@/contexts/SoundContext";
import { VideoProvider } from "@/contexts/VideoContext";

import AchievementLayout from "@/components/AchievementLayout";
import { MiniPlayer } from "@/components/MiniPlayer";
import { RecentlyViewedWindow } from "@/components/RecentlyViewedWindow";
import Footer from "@/components/Footer";
import { LoadingWrapper } from "@/components/ui/loading-wrapper";
import { ScrollToTop, ScrollProgress } from "@/components/ScrollToTop";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VideoShare - share your video ",
  description: "Launch your own video community with VideoHub Social. Upload, download, create accounts, and subscribe to channels—recreate the YouTube experience with your personal twist.",
  other: {
    "fc:frame": JSON.stringify({
      version: "next",
      imageUrl: "https://usdozf7pplhxfvrl.public.blob.vercel-storage.com/thumbnail_cmdv8gd0w000004iffg20has9-iJXFN5lixbVt1tt68JkQ9rq9gmEWdZ",
      button: {
        title: "Open with Ohara",
        action: {
          type: "launch_frame",
          name: "VideoShare - share your video ",
          url: "https://practical-cowboy-010.preview.series.engineering",
          splashImageUrl: "https://cdn.builder.io/api/v1/image/assets/TEMP/9756b3248bdd48d596519e7d98958e9df5588654dadf0bb17a71fc435bcb37b3?placeholderIfAbsent=true&apiKey=ad3941e5ec034c87bd50708c966e7b84",
          splashBackgroundColor: "#ffffff"
        }
      }
    })
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ThemeBodyClass />
          <LanguageProvider>
            <SoundProvider>
              <VideoProvider>
                <LoadingWrapper>
                  <AchievementProvider>
                <div className="min-h-screen flex flex-col">
                  <ScrollProgress />
                  <div className="flex-1">
                    <AchievementLayout>
                      {children}
                    </AchievementLayout>
                  </div>
                  <Footer />
                  <ScrollToTop />
                  <MiniPlayer />
                  <RecentlyViewedWindow />
                  <Toaster />
                </div>

                  </AchievementProvider>
                </LoadingWrapper>
              </VideoProvider>
            </SoundProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}