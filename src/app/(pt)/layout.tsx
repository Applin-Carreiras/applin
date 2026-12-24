import type { Metadata } from "next";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import FunnelFloatingWidget from "@/components/funnel/FunnelFloatingWidget";
import ToastNotification from "@/components/ui/ToastNotification";
import { EditorialSectionProvider } from "@/components/layout/EditorialSectionContext";
import { isFunnelEnabled, isServicesPromotionEnabled } from "@/lib/funnel/featureFlag";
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
  const servicesPromotionEnabled = isServicesPromotionEnabled();

  return (
    <EditorialSectionProvider>
      <div className="editorial flex min-h-screen flex-col bg-[var(--editorial-bg)] text-[var(--editorial-body-text)]">
        <RootHeader
          funnelEnabled={funnelEnabled}
          servicesPromotionEnabled={servicesPromotionEnabled}
        />
        <main id="main-content" className="flex-1 min-h-[70vh]">
          {children}
        </main>
        <Footer />
        <FunnelFloatingWidget funnelEnabled={funnelEnabled} />
        <ToastNotification />
      </div>
    </EditorialSectionProvider>
  );
}
