import type { Metadata, Viewport } from "next";
import {
  Sora,
  Plus_Jakarta_Sans,
  IBM_Plex_Mono,
  Playfair_Display,
} from "next/font/google";
import { notFound } from "next/navigation";
import { isLocale, htmlLang, ogLocale, locales, type Locale } from "@/lib/i18n";
import { getDictionary } from "@/data/translations";
import { SITE_URL } from "@/data/site";
import { Header } from "@/components/Header";
import { BackgroundFX } from "@/components/BackgroundFX";
import "@/app/globals.css";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-plex",
  weight: ["400", "500", "600"],
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

interface LocaleLayoutProps {
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LocaleLayoutProps): Promise<Metadata> {
  const { locale: raw } = await params;
  if (!isLocale(raw)) return {};
  const locale: Locale = raw;
  const t = getDictionary(locale);
  const url = `${SITE_URL}/${locale}`;

  const languages: Record<string, string> = {
    ht: `${SITE_URL}/ht`,
    fr: `${SITE_URL}/fr`,
    en: `${SITE_URL}/en`,
    "x-default": `${SITE_URL}/ht`,
  };

  return {
    metadataBase: new URL(SITE_URL),
    title: t.meta.title,
    description: t.meta.description,
    alternates: {
      canonical: url,
      languages,
    },
    openGraph: {
      type: "website",
      url,
      siteName: "BAYONDY",
      title: t.meta.title,
      description: t.meta.description,
      locale: ogLocale[locale],
      alternateLocale: locales
        .filter((l) => l !== locale)
        .map((l) => ogLocale[l]),
      images: [
        {
          url: "/opengraph-image.png",
          width: 1200,
          height: 630,
          alt: "BAYONDY HUB",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t.meta.title,
      description: t.meta.description,
      images: ["/opengraph-image.png"],
    },
    robots: {
      index: true,
      follow: true,
    },
    applicationName: "BAYONDY HUB",
  };
}

export const viewport: Viewport = {
  themeColor: "#07080B",
  colorScheme: "dark",
};

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps & { children: React.ReactNode }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;

  return (
    <html
      lang={htmlLang[locale]}
      suppressHydrationWarning
      className={`${sora.variable} ${jakarta.variable} ${plexMono.variable} ${playfair.variable}`}
    >
      <head>
        {/*
          Micro script : active l'état initial masqué des animations Reveal
          uniquement quand JavaScript est disponible (progressive enhancement).
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js');",
          }}
        />
      </head>
      <body className="font-sans">
        <BackgroundFX />
        <Header locale={locale} />
        {children}
      </body>
    </html>
  );
}
