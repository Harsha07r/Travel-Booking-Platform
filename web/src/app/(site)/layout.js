import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import JsonLd from '@/components/JsonLd';
import { REVIEWS, SITE } from '@/lib/site';
import { absoluteUrl } from '@/lib/seo';

const avgRating = (REVIEWS.reduce((sum, r) => sum + r.stars, 0) / REVIEWS.length).toFixed(1);

const organization = {
  '@context': 'https://schema.org',
  '@type': 'TravelAgency',
  name: SITE.name,
  url: SITE.url,
  description: SITE.description,
  image: absoluteUrl('/images/kashmir.webp'),
  telephone: SITE.phones[0],
  areaServed: ['Kashmir', 'Srinagar', 'Gulmarg', 'Pahalgam', 'Sonamarg', 'Ladakh', 'Leh', 'Jammu', 'Katra'],
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: Number(avgRating),
    reviewCount: REVIEWS.length,
    bestRating: 5,
    worstRating: 1,
  },
  review: REVIEWS.map((r) => ({
    '@type': 'Review',
    author: { '@type': 'Person', name: r.name },
    reviewRating: { '@type': 'Rating', ratingValue: r.stars, bestRating: 5, worstRating: 1 },
    reviewBody: r.quote,
  })),
};

export default function SiteLayout({ children }) {
  return (
    <>
      <a href="#main" className="sr-only">
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <WhatsAppButton />
      <JsonLd data={organization} />
    </>
  );
}
