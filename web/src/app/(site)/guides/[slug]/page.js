import Link from 'next/link';
import { notFound } from 'next/navigation';
import EnquiryForm from '@/components/EnquiryForm';
import JsonLd from '@/components/JsonLd';
import TourCard from '@/components/TourCard';
import { GUIDES, getGuide } from '@/lib/guides';
import { absoluteUrl, pageMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { getTours } from '@/lib/tours';

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return { title: 'Guide not found', robots: { index: false } };

  return pageMeta({
    title: guide.title,
    description: guide.description,
    path: `/guides/${guide.slug}`,
  });
}

export default async function GuidePage({ params }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const tours = await getTours();
  const related = tours.filter((t) =>
    `${t.title} ${t.destination}`.toLowerCase().includes(guide.tourMatch.toLowerCase())
  );
  const shownTours = related.length > 0 ? related : tours.slice(0, 3);
  const url = absoluteUrl(`/guides/${guide.slug}`);

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.description,
      datePublished: guide.publishedAt,
      mainEntityOfPage: url,
      author: { '@type': 'Organization', name: SITE.name },
      publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url },
        { '@type': 'ListItem', position: 2, name: 'Guides', item: absoluteUrl('/guides') },
        { '@type': 'ListItem', position: 3, name: guide.title, item: url },
      ],
    },
    ...(guide.faqs?.length
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: guide.faqs.map((f) => ({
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
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link> / <Link href="/guides">Guides</Link> / {guide.tourMatch}
          </nav>
          <h1>{guide.title}</h1>
          <span className="rule" />
          <p>{guide.readTime}</p>
        </div>
      </section>

      <section className="section">
        <div className="container tour-layout">
          <article className="tour-main">
            <p className="lead">{guide.description}</p>
            {guide.sections.map((s) => (
              <section key={s.heading}>
                <h2>{s.heading}</h2>
                <p>{s.body}</p>
              </section>
            ))}

            {guide.faqs?.length > 0 && (
              <>
                <h2>Frequently asked questions</h2>
                <div className="faq">
                  {guide.faqs.map((f) => (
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
            <EnquiryForm tours={tours.map(({ slug: s, title }) => ({ slug: s, title }))} sticky id="guide-enquiry" />
          </aside>
        </div>
      </section>

      <section className="section section--sand">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Explore packages</span>
            <h2>Related {guide.tourMatch} tours</h2>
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
