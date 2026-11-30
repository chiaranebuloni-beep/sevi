import { notFound } from "next/navigation";
import { ProductPage } from "@/components/Pages";
import { bySlug, products } from "@/data/products";
import { langs } from "@/i18n/dict";

export function generateStaticParams() {
  return langs.flatMap((lang) => products.map((p) => ({ lang, slug: p.slug })));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = bySlug(slug);
  if (!p) notFound();
  return <ProductPage slug={p.slug} />;
}
