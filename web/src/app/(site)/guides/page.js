import Link from 'next/link';
import { GUIDES } from '@/lib/guides';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Kashmir & Ladakh Travel Guides',
  description:
    'Practical travel guides for Kashmir, Dal Lake houseboats, Srinagar to Leh road trips and Vaishno Devi yatra planning.',
  path: '/guides',
});

export default function GuidesPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Travel guides</span>
          <h1>Plan smarter for the Himalayas</h1>
          <span className="rule" />
          <p>Season advice, packing notes and route tips from our local team in Kashmir and Ladakh.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="tour-grid">
            {GUIDES.map((g) => (
              <Link key={g.slug} href={`/guides/${g.slug}`} className="tour-card">
                <div className="tour-card__body">
                  <div className="tour-card__meta">
                    {g.readTime} &middot; {g.tourMatch}
                  </div>
                  <h3>{g.title}</h3>
                  <p>{g.description}</p>
                  <span className="tour-card__cta">Read guide</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
