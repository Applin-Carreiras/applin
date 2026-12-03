import type { Metadata } from "next";
import RootHeader from "@/components/layout/RootHeader";
import IndicatorsTickerBar from "@/components/layout/IndicatorsTickerBar";
import Footer from "@/components/layout/Footer";
import FloatingAction from "@/components/common/FloatingAction";
import TypebotBubble from "@/components/common/TypebotBubble";
import ToastNotification from "@/components/ui/ToastNotification";
import {
  GlobalPodcastProvider,
  PodcastFooterSpacer,
} from "@/components/editorial/GlobalPodcastProvider";
import { EditorialSectionProvider } from "@/components/layout/EditorialSectionContext";
import { defaultMetadata } from "../AppRootLayout";
import "../globals.css";

export const metadata: Metadata = {
  ...defaultMetadata,
  metadataBase: new URL("https://applin.com.br"),
  robots: { index: true, follow: true },
};

export default function PortugueseRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <EditorialSectionProvider>
      <GlobalPodcastProvider>
        <div className="editorial flex min-h-screen flex-col bg-[var(--editorial-bg)] text-[var(--editorial-body-text)]">
          <RootHeader />
          <IndicatorsTickerBar />
          <main id="main-content" className="flex-1 min-h-[70vh]">
            {children}
          </main>
          <Footer />
          <PodcastFooterSpacer />
          <FloatingAction mode="top" />
          <TypebotBubble />
          <ToastNotification />
        </div>
      </GlobalPodcastProvider>
    </EditorialSectionProvider>
  );
}
