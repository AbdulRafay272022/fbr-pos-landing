import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SERVICES } from "@/lib/services";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";

const BASE_URL = "https://phelixerp.online";
const WA_NUMBER = "923118366981";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = SERVICES.find((x) => x.slug === slug);
  if (!s) return { title: "Not Found" };
  const url = `${BASE_URL}/services/${s.slug}`;
  return {
    title: s.title,
    description: s.description,
    alternates: { canonical: url },
    openGraph: { title: s.title, description: s.description, url, type: "website" },
  };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const s = SERVICES.find((x) => x.slug === slug);
  if (!s) notFound();

  const wa = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`Hi, I want a demo of ${s.label}.`)}`;
  const schemas = [
    breadcrumbSchema([
      { name: "Home", url: "/" },
      { name: s.label, url: `/services/${s.slug}` },
    ]),
    faqSchema(s.faqs),
  ];
  const h2 = "text-2xl font-bold text-gray-900 mt-14 mb-5";
  const cta = (
    <a href={wa} target="_blank" rel="noreferrer"
      className="inline-block font-semibold text-white px-6 py-3 rounded-lg" style={{ background: "#15803D" }}>
      Book a free demo on WhatsApp
    </a>
  );

  return (
    <main className="min-h-screen bg-white text-gray-700">
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      ))}

      <nav className="border-b border-gray-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-bold" style={{ color: "#F97316" }}>Phelix ERP</Link>
          <div className="flex gap-5 text-sm">
            <Link href="/#pricing" className="hover:text-gray-900">Pricing</Link>
            <Link href="/blog" className="hover:text-gray-900">Blog</Link>
            <Link href="/contact" className="hover:text-gray-900">Contact</Link>
          </div>
        </div>
      </nav>

      <article className="max-w-4xl mx-auto px-6 py-12 leading-relaxed">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-5">{s.h1}</h1>
        <p className="text-lg mb-7">{s.answer}</p>
        {cta}

        <h2 className={h2}>{s.featuresTitle}</h2>
        <dl className="grid gap-x-10 gap-y-6 md:grid-cols-2">
          {s.features.map((f) => (
            <div key={f.title}>
              <dt className="font-semibold text-gray-900 mb-1">{f.title}</dt>
              <dd>{f.text}</dd>
            </div>
          ))}
        </dl>

        <h2 className={h2}>{s.dayTitle}</h2>
        <ol className="list-decimal pl-5 space-y-2">
          {s.day.map((step) => <li key={step}>{step}</li>)}
        </ol>

        <h2 className={h2}>What the FBR invoice looks like</h2>
        <p className="mb-5">
          Each submitted invoice carries the FBR invoice number, the HS code, the tax and a QR code your customer can scan.
          This is a sample with made-up details.
        </p>
        <Image src="/screenshot-print.png" width={1214} height={1296}
          alt="Sample Phelix ERP sales tax invoice with FBR invoice number and QR code"
          className="w-full max-w-lg h-auto border border-gray-200 rounded-lg" />

        <h2 className={h2}>Getting the tax right</h2>
        <p>{s.tax}</p>

        {s.caseStudy && (
          <>
            <h2 className={h2}>A customer example</h2>
            <p>
              {s.caseStudy.text}{" "}
              <Link href={`/case-studies/${s.caseStudy.slug}`} className="underline" style={{ color: "#C2410C" }}>Read the case study</Link>.
            </p>
          </>
        )}

        <h2 className={h2}>Price</h2>
        <p>{s.plan}</p>

        <h2 className={h2}>Common questions</h2>
        <div className="space-y-6">
          {s.faqs.map((f) => (
            <div key={f.q}>
              <h3 className="font-semibold text-gray-900 mb-1">{f.q}</h3>
              <p>{f.a}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-8 border-t border-gray-200">
          {cta}
          <p className="mt-8 text-sm">
            Also see:{" "}
            {SERVICES.filter((x) => x.slug !== s.slug).map((x, i) => (
              <span key={x.slug}>
                {i > 0 && ", "}
                <Link href={`/services/${x.slug}`} className="underline" style={{ color: "#C2410C" }}>{x.label}</Link>
              </span>
            ))}
          </p>
        </div>
      </article>
    </main>
  );
}
