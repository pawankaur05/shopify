
import { Link } from "react-router-dom";

const storyImage =
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=90";

const values = [
  {
    icon: "✧",
    title: "Thoughtful Selection",
    description:
      "We bring together carefully selected fashion and lifestyle essentials that make everyday shopping special.",
  },
  {
    icon: "◇",
    title: "Quality Matters",
    description:
      "We believe good style begins with products that combine comfort, practicality, and timeless appeal.",
  },
  {
    icon: "♡",
    title: "Your Individuality",
    description:
      "Your style should feel like you. Discover pieces that let your personality shine.",
  },
];

const features = [
  {
    number: "01",
    icon: "✦",
    title: "Curated Collections",
    description:
      "Explore a collection of fashion and lifestyle finds selected to inspire your everyday style.",
  },
  {
    number: "02",
    icon: "◇",
    title: "Easy Shopping",
    description:
      "Enjoy a smooth shopping experience with simple navigation and an effortless checkout process.",
  },
  {
    number: "03",
    icon: "♡",
    title: "Made for Everyone",
    description:
      "Discover different styles, categories, and everyday essentials in one convenient place.",
  },
];

export default function About() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f0eee9] text-stone-900 transition-colors duration-300 dark:bg-[#10111b] dark:text-white">

      {/* ================= HERO SECTION ================= */}

      <section className="relative mt-8 px-3 pt-8 pb-10 sm:mt-10 sm:px-5 sm:pt-10 lg:mt-12 lg:px-7">

        <div className="relative mx-auto max-w-[1800px] overflow-hidden rounded-[2.5rem] border border-white/70 shadow-[12px_12px_35px_rgba(0,0,0,0.12),-8px_-8px_25px_rgba(255,255,255,0.8)] dark:border-white/10">

          <div className="relative min-h-[540px] sm:min-h-[620px] lg:min-h-[700px]">

            <img
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=2000&q=90"
              alt="Fashion collection"
              className="absolute inset-0 h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-black/10" />

            <div className="relative flex min-h-[540px] items-center px-7 py-20 sm:min-h-[620px] sm:px-14 lg:min-h-[700px] lg:px-24">

              <div className="max-w-3xl">

                <span className="inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/15 px-6 py-3 text-xs font-bold uppercase tracking-[0.3em] text-white shadow-lg backdrop-blur-xl">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-violet-300" />
                  Get to Know Us
                </span>

                <h1 className="mt-9 font-serif text-5xl leading-tight text-white sm:text-6xl md:text-7xl lg:text-8xl">
                  More Than
                  <span className="mt-3 block italic text-white/75">
                    Just Shopping.
                  </span>
                </h1>

                <p className="mt-7 max-w-xl text-base leading-8 text-white/85 sm:text-lg">
                  We believe style is personal, everyday moments are
                  special, and finding something you love should always
                  feel effortless.
                </p>

                <div className="mt-10 flex flex-wrap gap-4">

                  <Link
                    to="/shop"
                    className="group inline-flex items-center gap-4 rounded-full bg-white px-8 py-4 text-sm font-bold text-stone-900 shadow-[0_8px_25px_rgba(0,0,0,0.25)] transition duration-300 hover:-translate-y-1 hover:bg-violet-100"
                  >
                    Explore Collection
                    <span className="transition-transform group-hover:translate-x-2">
                      →
                    </span>
                  </Link>

                  <a
                    href="#our-story"
                    className="inline-flex items-center rounded-full border border-white/40 bg-white/15 px-8 py-4 text-sm font-semibold text-white shadow-lg backdrop-blur-xl transition hover:bg-white/25"
                  >
                    Our Story ↓
                  </a>

                </div>

              </div>

            </div>

            <div className="absolute bottom-7 right-8 hidden rounded-full border border-white/30 bg-white/15 px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] text-white backdrop-blur-xl sm:block">
              Style · Comfort · Confidence
            </div>

          </div>

        </div>

      </section>

      {/* ================= INTRODUCTION ================= */}

      <section className="mx-auto max-w-[1800px] px-4 py-20 sm:px-6 lg:px-10">

        <div className="mx-auto max-w-3xl text-center">

          <span className="inline-flex rounded-full border border-violet-200 bg-violet-100/70 px-6 py-3 text-xs font-bold uppercase tracking-[0.3em] text-violet-800 shadow-[4px_4px_10px_rgba(0,0,0,0.05),-3px_-3px_10px_rgba(255,255,255,0.9)] dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300">
            A Little About Us
          </span>

          <h2 className="mt-7 font-serif text-4xl leading-tight italic sm:text-5xl md:text-6xl">
            Style should feel
            <span className="block text-violet-700 dark:text-violet-400">
              personal.
            </span>
          </h2>

          <p className="mt-7 text-base leading-9 text-stone-600 dark:text-gray-400">
            Welcome to our world of fashion and lifestyle. We created
            this space to make discovering your next favourite piece
            enjoyable, inspiring, and simple. From everyday essentials
            to statement styles, there is always something new to
            explore.
          </p>

        </div>

      </section>

      {/* ================= OUR STORY ================= */}

      <section
        id="our-story"
        className="mx-auto max-w-[1800px] px-4 py-16 sm:px-6 lg:px-10"
      >

        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">

          {/* Image */}

          <div className="relative">

            <div className="absolute -left-5 -top-5 h-40 w-40 rounded-full bg-violet-300/40 blur-[70px] dark:bg-violet-600/20" />

            <div className="relative rounded-[2.5rem] border border-white/80 bg-white/50 p-3 shadow-[12px_12px_30px_rgba(0,0,0,0.10),-8px_-8px_25px_rgba(255,255,255,0.9)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">

              <div className="overflow-hidden rounded-[2rem]">

                <img
                  src={storyImage}
                  alt="Our fashion story"
                  className="h-[430px] w-full object-cover transition duration-700 hover:scale-105 sm:h-[550px]"
                />

              </div>

              <div className="absolute -bottom-7 right-5 rounded-3xl border border-white/60 bg-white/80 px-7 py-5 shadow-xl backdrop-blur-2xl sm:right-10 dark:border-white/10 dark:bg-[#242238]/90">

                <p className="font-serif text-3xl italic text-violet-800 dark:text-violet-300">
                  Your Style.
                </p>

                <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-stone-500 dark:text-gray-400">
                  Your Story.
                </p>

              </div>

            </div>

          </div>

          {/* Story Text */}

          <div className="pt-8 lg:pt-0">

            <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-700 dark:text-violet-400">
              Our Story
            </p>

            <h2 className="mt-5 font-serif text-4xl leading-tight italic sm:text-5xl lg:text-6xl">
              A place where
              <span className="block text-violet-700 dark:text-violet-400">
                style meets you.
              </span>
            </h2>

            <p className="mt-7 text-base leading-9 text-stone-600 dark:text-gray-400">
              We believe shopping should be more than simply finding
              products. It should be about discovering things that
              complement your personality and make you feel good.
            </p>

            <p className="mt-5 text-base leading-9 text-stone-600 dark:text-gray-400">
              That is why our store brings together different fashion
              and lifestyle categories in one place. Whether you are
              refreshing your wardrobe or looking for something
              special, we want every visit to bring you a little
              inspiration.
            </p>

            <Link
              to="/shop"
              className="group mt-9 inline-flex items-center gap-4 rounded-full bg-gradient-to-br from-violet-600 to-violet-800 px-8 py-4 text-sm font-bold text-white shadow-[7px_7px_18px_rgba(91,33,182,0.25),-4px_-4px_12px_rgba(255,255,255,0.6)] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              Discover Our Store
              <span className="transition-transform group-hover:translate-x-2">
                →
              </span>
            </Link>

          </div>

        </div>

      </section>

      {/* ================= OUR MISSION ================= */}

      <section className="mx-auto max-w-[1800px] px-4 py-24 sm:px-6 lg:px-10">

        <div className="relative overflow-hidden rounded-[2.5rem] border border-white/70 bg-gradient-to-br from-[#eee8f7] via-[#e9e2f0] to-[#e4dced] px-6 py-20 shadow-[15px_15px_35px_rgba(0,0,0,0.08),-10px_-10px_30px_rgba(255,255,255,0.85)] sm:px-12 lg:px-20 dark:border-white/10 dark:from-gray-900 dark:via-[#1b1930] dark:to-[#251b38]">

          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-violet-300/40 blur-[90px]" />

          <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-purple-300/40 blur-[90px]" />

          <div className="relative mx-auto max-w-4xl text-center">

            <span className="inline-flex rounded-full border border-white/70 bg-white/50 px-6 py-3 text-xs font-bold uppercase tracking-[0.3em] text-violet-800 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:text-violet-300">
              What Drives Us
            </span>

            <h2 className="mt-8 font-serif text-4xl italic leading-tight sm:text-5xl md:text-6xl">
              Our Mission
            </h2>

            <p className="mt-7 text-base leading-9 text-stone-600 sm:text-lg dark:text-gray-300">
              To create a welcoming shopping destination where
              discovering fashion and lifestyle essentials feels
              inspiring, convenient, and personal. We want to make
              it easier for everyone to express their individuality
              through the things they choose.
            </p>

            <div className="mt-12 grid gap-5 sm:grid-cols-3">

              {[
                ["✧", "Inspire"],
                ["◇", "Discover"],
                ["♡", "Express"],
              ].map(([icon, label]) => (

                <div
                  key={label}
                  className="rounded-3xl border border-white/70 bg-white/45 px-5 py-7 shadow-[7px_7px_18px_rgba(0,0,0,0.07),-5px_-5px_15px_rgba(255,255,255,0.8)] backdrop-blur-xl transition duration-300 hover:-translate-y-2 dark:border-white/10 dark:bg-white/[0.05]"
                >

                  <span className="text-4xl text-violet-700 dark:text-violet-300">
                    {icon}
                  </span>

                  <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em]">
                    {label}
                  </p>

                </div>

              ))}

            </div>

          </div>

        </div>

      </section>

      {/* ================= OUR VALUES ================= */}

      <section className="mx-auto max-w-[1800px] px-4 py-16 sm:px-6 lg:px-10">

        <div className="mb-14 text-center">

          <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-700 dark:text-violet-400">
            What We Believe In
          </p>

          <h2 className="mt-5 font-serif text-4xl italic sm:text-5xl">
            Our Values
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-8 text-stone-500 dark:text-gray-400">
            The ideas that shape our store and the experience we want
            every visitor to enjoy.
          </p>

        </div>

        <div className="grid gap-7 md:grid-cols-3">

          {values.map((item) => (

            <div
              key={item.title}
              className="group rounded-[2rem] border border-white/80 bg-white/50 p-8 shadow-[9px_9px_22px_rgba(0,0,0,0.08),-7px_-7px_18px_rgba(255,255,255,0.9)] backdrop-blur-xl transition duration-500 hover:-translate-y-3 hover:shadow-[14px_14px_30px_rgba(0,0,0,0.13)] dark:border-white/10 dark:bg-white/[0.04]"
            >

              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-purple-200 text-3xl text-violet-700 shadow-[5px_5px_12px_rgba(0,0,0,0.08),-4px_-4px_10px_rgba(255,255,255,0.9)] transition duration-300 group-hover:scale-110 dark:from-violet-900/50 dark:to-purple-900/50 dark:text-violet-300">

                {item.icon}

              </div>

              <h3 className="mt-8 text-xl font-semibold">
                {item.title}
              </h3>

              <p className="mt-4 text-sm leading-8 text-stone-500 dark:text-gray-400">
                {item.description}
              </p>

              <div className="mt-7 h-1 w-12 rounded-full bg-gradient-to-r from-violet-500 to-purple-300 transition-all duration-300 group-hover:w-24" />

            </div>

          ))}

        </div>

      </section>

      {/* ================= WHY CHOOSE US ================= */}

      <section className="mx-auto max-w-[1800px] px-4 py-24 sm:px-6 lg:px-10">

        <div className="grid items-center gap-14 lg:grid-cols-2">

          <div>

            <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-700 dark:text-violet-400">
              The Experience
            </p>

            <h2 className="mt-5 font-serif text-4xl italic leading-tight sm:text-5xl md:text-6xl">
              Shopping that
              <span className="block text-violet-700 dark:text-violet-400">
                feels different.
              </span>
            </h2>

            <p className="mt-7 max-w-xl text-base leading-9 text-stone-600 dark:text-gray-400">
              We want your shopping journey to feel comfortable,
              inspiring, and easy from the moment you arrive.
              Here is what makes our store special.
            </p>

            <Link
              to="/shop"
              className="mt-9 inline-flex items-center gap-3 rounded-full border border-violet-700 bg-gradient-to-br from-violet-600 to-violet-800 px-8 py-4 text-sm font-bold text-white shadow-xl transition hover:-translate-y-1 hover:shadow-2xl"
            >
              Shop Now
              <span>→</span>
            </Link>

          </div>

          <div className="grid gap-5 sm:grid-cols-2">

            {features.map((item) => (

              <div
                key={item.number}
                className={`rounded-3xl border border-white/70 bg-white/55 p-7 shadow-[8px_8px_20px_rgba(0,0,0,0.07),-6px_-6px_18px_rgba(255,255,255,0.85)] backdrop-blur-2xl transition duration-300 hover:-translate-y-2 dark:border-white/10 dark:bg-white/[0.05] ${
                  item.number === "03" ? "sm:col-span-2" : ""
                }`}
              >

                <div className="flex items-center justify-between">

                  <span className="text-3xl text-violet-700 dark:text-violet-300">
                    {item.icon}
                  </span>

                  <span className="font-serif text-2xl italic text-violet-300 dark:text-violet-700">
                    {item.number}
                  </span>

                </div>

                <h3 className="mt-6 text-lg font-semibold">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-stone-500 dark:text-gray-400">
                  {item.description}
                </p>

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* ================= FINAL CTA ================= */}

      <section className="mx-auto max-w-[1800px] px-4 pb-24 sm:px-6 lg:px-10">

        <div className="relative overflow-hidden rounded-[2.5rem] border border-white/60 bg-gradient-to-br from-[#eee8f7] via-[#e8e1f0] to-[#e5dced] px-7 py-20 text-center shadow-[15px_15px_35px_rgba(0,0,0,0.08),-10px_-10px_30px_rgba(255,255,255,0.8)] sm:px-12 dark:border-white/10 dark:from-gray-900 dark:via-[#1b1930] dark:to-[#251b38]">

          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-violet-300/40 blur-[90px]" />

          <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-purple-300/40 blur-[90px]" />

          <div className="relative">

            <span className="inline-flex rounded-full border border-white/70 bg-white/50 px-6 py-3 text-xs font-bold uppercase tracking-[0.3em] text-violet-800 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:text-violet-300">
              Your Next Favourite Find
            </span>

            <h2 className="mx-auto mt-8 max-w-3xl font-serif text-4xl italic leading-tight text-stone-900 sm:text-5xl md:text-6xl dark:text-white">
              Let's find something that feels like you.
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-stone-600 dark:text-gray-400">
              Your style journey starts here. Explore our collection
              and discover something worth loving.
            </p>

            <Link
              to="/shop"
              className="mt-10 inline-flex items-center gap-4 rounded-full bg-gradient-to-br from-violet-600 to-violet-800 px-10 py-5 text-sm font-bold text-white shadow-[8px_8px_20px_rgba(91,33,182,0.3),-4px_-4px_12px_rgba(255,255,255,0.5)] transition duration-300 hover:-translate-y-1 hover:shadow-2xl"
            >
              Explore the Store
              <span>→</span>
            </Link>

          </div>

        </div>

      </section>

    </main>
  );
}
