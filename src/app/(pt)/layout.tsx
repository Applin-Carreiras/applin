import type { Metadata } from "next";
import RootHeader from "@/components/layout/RootHeader";
import IndicatorsTickerBar from "@/components/layout/IndicatorsTickerBar";
import Footer from "@/components/layout/Footer";
import FloatingAction from "@/components/common/FloatingAction";
import FunnelFloatingWidget from "@/components/funnel/FunnelFloatingWidget";
import ToastNotification from "@/components/ui/ToastNotification";
import { EditorialSectionProvider } from "@/components/layout/EditorialSectionContext";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";
import { defaultMetadata } from "../AppRootLayout";
import "../globals.css";

const isNonProdEnv = process.env.NEXT_PUBLIC_APP_ENV === "staging";

export const metadata: Metadata = {
  ...defaultMetadata,
  metadataBase: new URL("https://applin.com.br"),
  robots: isNonProdEnv
    ? { index: false, follow: false }
    : { index: true, follow: true },
};

export default function PortugueseRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const funnelEnabled = isFunnelEnabled();

  return (
    <EditorialSectionProvider>
      <div className="editorial flex min-h-screen flex-col bg-[var(--editorial-bg)] text-[var(--editorial-body-text)]">
        <RootHeader funnelEnabled={funnelEnabled} />
        <IndicatorsTickerBar />
        <main id="main-content" className="flex-1 min-h-[70vh]">
          {children}
        </main>
        <Footer />
        <FloatingAction mode="top" funnelEnabled={funnelEnabled} />
        <FunnelFloatingWidget funnelEnabled={funnelEnabled} />
        <ToastNotification />
      </div>
    </EditorialSectionProvider>
  );
}
