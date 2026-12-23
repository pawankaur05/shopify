
import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section className="bg-violet-100">

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 md:grid-cols-2 md:py-28">

        <div>

          <p className="font-semibold uppercase tracking-widest text-violet-700">
            New Collection
          </p>

          <h1 className="mt-5 text-4xl font-bold leading-tight text-stone-900 sm:text-5xl">
            Discover Your
            <span className="block text-violet-700">
              Everyday Style
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-7 text-stone-600">
            Explore our latest collection of carefully selected products made for your everyday needs.
          </p>

          <Link
            to="/shop"
            className="mt-8 inline-block rounded-full bg-stone-900 px-8 py-4 font-semibold text-white hover:bg-violet-700"
          >
            Shop Now
          </Link>

        </div>

        <div className="flex min-h-72 items-center justify-center rounded-3xl bg-white p-10">

          <div className="text-center">
            <span className="text-8xl">
              🛍️
            </span>

            <p className="mt-5 text-xl font-semibold text-stone-800">
              Your Shopping Destination
            </p>
          </div>

        </div>

      </div>

    </section>
  );
}
