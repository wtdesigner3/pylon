import Script from "next/script";
import { getPublicSettings, getCatalogNavigation } from "@/lib/public-data";
import { MotionRoot } from "@/components/animations/MotionPrimitives";
import EnquiryModalProvider from "@/components/core/EnquiryModalProvider";
import ClientTracker from "@/components/core/ClientTracker";
import NavigationProgress from "@/components/core/NavigationProgress";
import MaintenanceScreen from "@/components/core/MaintenanceScreen";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingActions from "@/components/layout/FloatingActions";

export default async function PublicLayout({ children }) {
  const [settings, nav] = await Promise.all([
    getPublicSettings(),
    getCatalogNavigation(),
  ]);

  if (settings?.isMaintenanceMode || settings?.emergencyShutdown) {
    return <MaintenanceScreen settings={settings} />;
  }

  const gaId =
    settings?.googleAnalyticsId && /^G-[A-Z0-9]+$/i.test(settings.googleAnalyticsId)
      ? settings.googleAnalyticsId
      : "";
  const gtmId =
    settings?.googleTagManagerId && /^GTM-[A-Z0-9]+$/i.test(settings.googleTagManagerId)
      ? settings.googleTagManagerId
      : "";

  return (
    <MotionRoot>
      <EnquiryModalProvider whatsappNumber={settings?.whatsappNumber}>
        <NavigationProgress />
        <ClientTracker />

        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="pylon-ga4" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        )}

        {gtmId && (
          <Script id="pylon-gtm" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
          </Script>
        )}

        <Header
          settings={settings}
          categories={nav.categories}
          subcategories={nav.subcategories}
        />

        <main className="min-h-[65vh]">{children}</main>

        <Footer
          settings={settings}
          categories={nav.categories}
          subcategories={nav.subcategories}
        />

        <FloatingActions whatsappNumber={settings?.whatsappNumber} />
      </EnquiryModalProvider>
    </MotionRoot>
  );
}
