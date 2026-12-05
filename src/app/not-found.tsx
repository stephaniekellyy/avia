import Link from 'next/link';

/**
 * Global 404 for paths outside the [locale] segment. Bilingual and
 * unstyled-by-locale, because there is no locale context here.
 */
export default function GlobalNotFound() {
  return (
    <main className="mx-auto max-w-prose px-4 py-12">
      <h1 className="text-3xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mt-2">Page not found.</p>
      <p className="mt-6">
        <Link className="font-semibold text-blue-700 underline" href="/id">
          Kembali ke Beranda / Back to home
        </Link>
      </p>
    </main>
  );
}
