import Link from 'next/link';

export default function SiteHeader() {
  return <header className="site-header">
    <div className="site-header-inner">
      <Link href="/restaurant/1" className="brand" aria-label="Zomato Lite home">
        <span className="brand-word">zomato</span><span className="brand-lite">lite</span>
      </Link>
      <div className="location-chip"><span className="location-pin" aria-hidden="true">●</span><span>Ludhiana, Punjab</span><span className="location-chevron" aria-hidden="true">⌄</span></div>
      <span className="header-section">Restaurant reviews</span>
    </div>
  </header>;
}
