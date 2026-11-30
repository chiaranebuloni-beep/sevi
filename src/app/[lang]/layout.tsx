import type { Metadata, Viewport } from "next";
import { Dela_Gothic_One } from "next/font/google";
import { notFound } from "next/navigation";
import { dicts, isLang, langs } from "@/i18n/dict";
import Providers from "@/components/Providers";
import AgeGate from "@/components/AgeGate";
import Header from "@/components/Header";
import "../globals.css";

// Font dei titoli: Dela Gothic One, scelto dall'utente dopo aver provato Megion (30/11/2026).
// Megion Bold resta pronto in src/fonts con la licenza in riferimenti/font. Per rimetterlo:
//   import localFont from "next/font/local";
//   const display = localFont({ src: "../../fonts/Megion-Bold.woff2", weight: "400", variable: "--font-display", display: "swap" });
// e nei titoli giganti usare la larghezza `em` dei prodotti al posto del numero di lettere (vedi CLAUDE.md).
const display = Dela_Gothic_One({ weight: "400", subsets: ["latin"], variable: "--font-display", display: "swap" });
// Testi: Helvetica Neue, definita in globals.css (font di sistema, non si può incorporare senza licenza).
// Le scritte piccole in maiuscolo usano Helvetica Neue in grassetto (definita in globals.css): il font monospaziato non piaceva.

// Indirizzo pubblico: serve per l'immagine di anteprima quando si condivide il link. Cambiarlo al passaggio su sevigin.it.
const SITE = "https://sevi-phi.vercel.app";
const TITLE = "SEVI · Premium Spirits";
const DESCRIPTION = {
  it: "Distillati premium tra tradizione italiana e ispirazione greca. Storia Ellenica, Visione Italiana.",
  en: "Premium spirits between Italian craft and Greek inspiration. Hellenic story, Italian vision.",
};

// L'immagine di anteprima è il file opengraph-image.jpg in questa cartella.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const description = lang === "en" ? DESCRIPTION.en : DESCRIPTION.it;
  return {
    metadataBase: new URL(SITE),
    title: TITLE,
    description,
    openGraph: { title: TITLE, description, siteName: "SEVI", type: "website", locale: lang === "en" ? "en_GB" : "it_IT" },
    twitter: { card: "summary_large_image", title: TITLE, description },
    // Bozza: finché il sito non sostituisce quello attuale, i motori di ricerca non devono indicizzarlo. Togliere al lancio.
    robots: { index: false, follow: false },
  };
}
export const viewport: Viewport = { themeColor: "#1c6ab0" };

export function generateStaticParams() {
  return langs.map((lang) => ({ lang }));
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} className={display.variable}>
      <body>
        <Providers t={dicts[lang]} lang={lang}>
          <AgeGate />
          <Header />
          {children}
        </Providers>
      </body>
    </html>
  );
}
