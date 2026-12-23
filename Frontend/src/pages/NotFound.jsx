
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-20 text-center">

      <p className="text-sm font-semibold uppercase tracking-widest text-violet-700">
        404 Error
      </p>

      <h1 className="mt-3 text-4xl font-bold text-stone-900">
        Page Not Found
      </h1>

      <p className="mt-4 text-stone-600">
        Sorry, the page you are looking for doesn't exist.
      </p>

      <Link
        to="/"
        className="mt-8 inline-block rounded-full bg-stone-900 px-7 py-3 font-semibold text-white hover:bg-violet-700"
      >
        Go Home
      </Link>

    </main>
  );
}
