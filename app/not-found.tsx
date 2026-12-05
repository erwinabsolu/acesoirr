import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="narrow tunnel stack">
      <h1>Page introuvable</h1>
      <p className="muted">Ce profil ou cette page n&apos;existe plus.</p>
      <Link href="/recherche" className="btn">
        Trouver un communicant
      </Link>
    </main>
  );
}
