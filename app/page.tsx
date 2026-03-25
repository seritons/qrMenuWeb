import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-4">
      <div className="w-full rounded-2xl border border-neutral-200 bg-white p-6 text-center">
        <h1 className="text-2xl font-semibold text-neutral-950">QR Menu Web</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Test menü ekranına gitmek için aşağıyı kullan.
        </p>

        <div className="mt-6">
          <Link
            href="/menu/test-business-1"
            className="inline-flex rounded-xl bg-neutral-950 px-4 py-2 text-sm font-medium text-white"
          >
            Test Menü Aç
          </Link>
        </div>
      </div>
    </main>
  );
}