import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import EnquiryForm from '@/components/EnquiryForm';
import JsonLd from '@/components/JsonLd';
import TourCard from '@/components/TourCard';
import { DESTINATION_DETAILS, getDestination } from '@/lib/destinations';
import { absoluteUrl, pageMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { getTours } from '@/lib/tours';

export function generateStaticParams() {
  return DESTINATION_DETAILS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const dest = getDestination(slug);
  if (!dest) return { title: 'Destination not found', robots: { index: false } };

  return pageMeta({
    title: dest.seoTitle,
    description: dest.seoDescription,
    path: `/destinations/${dest.slug}`,
    image: dest.image,
  });
}

export default async function DestinationPage({ params }) {
  const { slug } = await params;
  const dest = getDestination(slug);
  if (!dest) notFound();

  const tours = await getTours();
  const related = tours.filter((t) =>
    `${t.title} ${t.destination}`.toLowerCase().includes(dest.tourMatch.toLowerCase())
  );
  const shownTours = related.length > 0 ? related : tours.slice(0, 3);
  const url = absoluteUrl(`/destinations/${dest.slug}`);

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'TouristDestination',
      name: dest.name,
      description: dest.seoDescription,
      url,
      image: absoluteUrl(dest.image),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url },
        { '@type': 'ListItem', position: 2, name: 'Destinations', item: absoluteUrl('/#destinations') },
        { '@type': 'ListItem', position: 3, name: dest.name, item: url },
      ],
    },
    ...(dest.faqs?.length
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: dest.faqs.map((f) => ({
              '@type': 'Question',
              name: f.question,
              acceptedAnswer: { '@type': 'Answer', text: f.answer },
            })),
          },
        ]
      : []),
  ];

  return (
    <>
      <section className="tour-hero">
        <div className="tour-hero__media">
          <Image src={dest.image} alt={dest.name} fill sizes="100vw" priority fetchPriority="high" style={{ objectFit: 'cover' }} />
        </div>
        <div className="container tour-hero__content">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link> / <Link href="/#destinations">Destinations</Link> / {dest.name}
          </nav>
          <h1>{dest.name}</h1>
          <div className="tour-facts">
            <span>{dest.region}</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container tour-layout">
          <article className="tour-main">
            <h2>About {dest.name}</h2>
            {dest.overview.map((p, i) => (
              <p key={i}>{p}</p>
            ))}

            <h2>Best time to visit</h2>
            <p>{dest.bestTime}</p>

            <h2>Highlights</h2>
            <ul className="highlights">
              {dest.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>

            {dest.faqs?.length > 0 && (
              <>
                <h2>Questions</h2>
                <div className="faq">
                  {dest.faqs.map((f) => (
                    <details key={f.question}>
                      <summary>{f.question}</summary>
                      <p>{f.answer}</p>
                    </details>
                  ))}
                </div>
              </>
            )}
          </article>

          <aside>
            <EnquiryForm tours={tours.map(({ slug: s, title }) => ({ slug: s, title }))} sticky id="dest-enquiry" />
          </aside>
        </div>
      </section>

      <section className="section section--sand">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Recommended packages</span>
            <h2>Tours covering {dest.name}</h2>
            <span className="rule" />
          </div>
          <div className="tour-grid">
            {shownTours.map((t) => (
              <TourCard key={t.slug} tour={t} />
            ))}
          </div>
        </div>
      </section>

      {structuredData.map((d, i) => (
        <JsonLd key={i} data={d} />
      ))}
    </>
  );
}
