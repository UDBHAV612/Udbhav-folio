import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="case">
      <header className="case-head" data-tone="light">
        <h1>Page not found</h1>
        <p>This address doesn&apos;t match any page on the site.</p>
        <div className="actions"><Link href="/" className="button">Go to the homepage</Link></div>
      </header>
    </main>
  );
}
