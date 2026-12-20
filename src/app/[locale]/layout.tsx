import type { Metadata, Viewport } from "next";
import Script from "next/script";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, isRtl } from "@/i18n/routing";
import { inter, plexArabic } from "@/app/fonts";
import LenisProvider from "@/components/LenisProvider";
import MotionProvider from "@/components/MotionProvider";
import { isIndexable, metadataBase } from "@/lib/seo";
import OrganizationJsonLd from "@/components/seo/OrganizationJsonLd";
import MotionDirector, { motionBootScript } from "@/components/animations/MotionDirector";
import Navbar from "@/components/layout/Navbar/Navbar";
import Footer from "@/components/layout/Footer/Footer";
import { getPublicSettings } from "@/lib/api/settings";
import "@/app/styles/scss/style.scss";

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Refresh shared header/footer data and page content periodically.
export const revalidate = 300;

/** Site-wide defaults; every page (incl. Home) sets its own title/description/canonical via pageMetadata(). */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta" });
  const settings = await getPublicSettings();
  return {
    metadataBase,
    applicationName: "WAPTCO",
    title: t("title"),
    description: t("description"),
    icons: settings?.branding.favicon ? { icon: settings.branding.favicon } : undefined,
    formatDetection: { telephone: false, email: false, address: false },
    robots: isIndexable ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export const viewport: Viewport = { themeColor: "#0a193f", width: "device-width", initialScale: 1 };

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const tc = await getTranslations({ locale, namespace: "Common" });

  return (
    <html lang={locale} dir={isRtl(locale) ? "rtl" : "ltr"} className={`${inter.variable} ${plexArabic.variable}`} suppressHydrationWarning>
      <head>
        <Script id="motion-boot" strategy="beforeInteractive">
          {motionBootScript}
        </Script>
        <OrganizationJsonLd locale={locale} />
      </head>
      <body suppressHydrationWarning>
        <a href="#main" className="skip_link">
          {tc("skipToContent")}
        </a>
        <NextIntlClientProvider>
          <MotionProvider>
            <LenisProvider>
              <Navbar />
              <main id="main" tabIndex={-1}>
                {children}
              </main>
              <Footer />
              <MotionDirector />
            </LenisProvider>
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
