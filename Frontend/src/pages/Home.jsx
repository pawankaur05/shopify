import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import {
  getAllProducts,
  searchProducts,
} from "../services/ProductService";

// ================= HERO SLIDER IMAGES =================

const heroImages = [
  {
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1800&q=90",
    title: "Discover Your Style",
    subtitle: "Fashion that feels like you.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1800&q=90",
    title: "Everyday Elegance",
    subtitle: "Make every moment stylish.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=90",
    title: "The New Collection",
    subtitle: "Find something worth loving.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1800&q=90",
    title: "Style Meets Comfort",
    subtitle: "Explore pieces made for everyday life.",
  },
];

// ================= IMAGE URL =================

const getImageUrl = (image) => {
  if (!image || typeof image !== "string") return "";

  if (image.startsWith("http")) {
    return image;
  }

  return `http://localhost:5000${image}`;
};

// ================= PRICE FORMAT =================

const formatPrice = (price, currency = "INR") => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
  }).format(Number(price) || 0);
};

// ================= PRODUCT IMAGE FALLBACK =================

const handleImageError = (e) => {
  const img = e.currentTarget;

  img.style.display = "none";

  const fallback = img.nextElementSibling;

  if (fallback) {
    fallback.style.display = "flex";
  }
};

export default function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeHero, setActiveHero] = useState(0);
  const [heroDirection, setHeroDirection] = useState("next");

  const bestSellerRef = useRef(null);

  // ================= HERO SLIDER NAVIGATION =================

  const nextHero = () => {
    setHeroDirection("next");
    setActiveHero((prev) => (prev + 1) % heroImages.length);
  };

  const previousHero = () => {
    setHeroDirection("prev");
    setActiveHero(
      (prev) => (prev - 1 + heroImages.length) % heroImages.length
    );
  };

  const goToHero = (index) => {
    if (index === activeHero) return;

    const nextDistance =
      (index - activeHero + heroImages.length) % heroImages.length;

    const previousDistance =
      (activeHero - index + heroImages.length) % heroImages.length;

    setHeroDirection(
      nextDistance <= previousDistance ? "next" : "prev"
    );

    setActiveHero(index);
  };

  // ================= HERO AUTO SLIDER =================

  useEffect(() => {
    const sliderInterval = setInterval(() => {
      setHeroDirection("next");
      setActiveHero((prev) => (prev + 1) % heroImages.length);
    }, 4000);

    return () => clearInterval(sliderInterval);
  }, []);

  const displayedProducts = products.slice(0, 20);

  // ================= BEST SELLERS =================

  const bestSellers = [...products]
    .sort((a, b) => {
      const ratingA = Number(
        a.rating?.average ??
          a.rating ??
          a.ratings?.average ??
          a.averageRating ??
          0
      );

      const ratingB = Number(
        b.rating?.average ??
          b.rating ??
          b.ratings?.average ??
          b.averageRating ??
          0
      );

      return ratingB - ratingA;
    })
    .slice(0, 10);

  const scrollBestSellers = (direction) => {
    if (!bestSellerRef.current) return;

    bestSellerRef.current.scrollBy({
      left: direction === "next" ? 380 : -380,
      behavior: "smooth",
    });
  };

  // ================= FETCH PRODUCTS =================

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await getAllProducts();
        setProducts(Array.isArray(response) ? response : []);
      } catch (error) {
        console.error("Fetch products error:", error);
        setError("Unable to load products.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // ================= SEARCH PRODUCTS =================

  const handleSearch = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = search.trim()
        ? await searchProducts(search)
        : await getAllProducts();

      setProducts(Array.isArray(response) ? response : []);

      if (bestSellerRef.current) {
        bestSellerRef.current.scrollTo({
          left: 0,
          behavior: "smooth",
        });
      }
    } catch (error) {
      console.error("Search products error:", error);
      setError("Unable to search products.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#f0eee9] text-stone-900 transition-colors duration-300 dark:bg-[#10111b] dark:text-white">

      {/* ================= HERO IMAGE SLIDER ================= */}

      <section className="relative mt-8 px-3 pt-8 pb-10 sm:mt-10 sm:px-5 sm:pt-10 lg:mt-12 lg:px-7 lg:pt-12">

        {/* Same soft shadow treatment as the About page */}

        <div className="relative mx-auto w-full max-w-[1800px] overflow-hidden rounded-[2.5rem] border border-white/70 bg-white/60 p-2 shadow-[0_20px_50px_rgba(0,0,0,0.12)] backdrop-blur-xl transition-all duration-500 dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[0_20px_50px_rgba(0,0,0,0.4)]">

          <div className="relative h-[480px] overflow-hidden rounded-[2rem] sm:h-[550px] md:h-[650px] lg:h-[720px]">

            {heroImages.map((item, index) => (
              <div
                key={item.image}
                className={`absolute inset-0 transition-transform duration-1000 ease-in-out ${
                  activeHero === index
                    ? "translate-x-0"
                    : heroDirection === "next"
                      ? "-translate-x-full"
                      : "translate-x-full"
                }`}
                style={{
                  zIndex: activeHero === index ? 1 : 0,
                }}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}

            <div className="absolute inset-0 z-10 bg-gradient-to-r from-black/70 via-black/35 to-transparent" />

            <div className="absolute inset-0 z-20 flex items-center px-7 sm:px-12 md:px-20">
              <div className="max-w-2xl text-white">

                <span className="inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/15 px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] backdrop-blur-lg">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                  Discover Something Beautiful
                </span>

                <h1 className="mt-8 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl md:text-7xl">
                  {heroImages[activeHero].title}

                  <span className="mt-3 block font-serif font-normal italic text-white/80">
                    Extraordinary style.
                  </span>
                </h1>

                <p className="mt-6 max-w-lg text-base leading-8 text-white/85 sm:text-lg">
                  {heroImages[activeHero].subtitle} Explore our thoughtfully
                  curated collection of fashion, lifestyle, and everyday
                  essentials.
                </p>

                <Link
                  to="/shop"
                  className="group mt-9 inline-flex items-center gap-4 rounded-full bg-white px-9 py-4 text-sm font-semibold text-stone-900 shadow-xl transition duration-300 hover:-translate-y-1 hover:bg-violet-100"
                >
                  Explore Collection
                  <span className="transition-transform group-hover:translate-x-2">
                    →
                  </span>
                </Link>

              </div>
            </div>

            {/* Previous Button */}

            <button
              type="button"
              onClick={previousHero}
              aria-label="Previous image"
              className="absolute left-5 top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-white/20 text-2xl text-white shadow-lg backdrop-blur-xl transition hover:bg-white hover:text-stone-900 sm:left-8"
            >
              ‹
            </button>

            {/* Next Button */}

            <button
              type="button"
              onClick={nextHero}
              aria-label="Next image"
              className="absolute right-5 top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-white/20 text-2xl text-white shadow-lg backdrop-blur-xl transition hover:bg-white hover:text-stone-900 sm:right-8"
            >
              ›
            </button>

            {/* Slider Indicators */}

            <div className="absolute bottom-8 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3">
              {heroImages.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => goToHero(index)}
                  aria-label={`Show image ${index + 1}`}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    activeHero === index
                      ? "w-10 bg-white"
                      : "w-2.5 bg-white/50 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>

            {/* Slide Counter */}

            <div className="absolute bottom-7 right-8 z-30 hidden rounded-full border border-white/30 bg-white/15 px-5 py-2 text-sm font-medium text-white backdrop-blur-xl sm:block">
              {String(activeHero + 1).padStart(2, "0")} /{" "}
              {String(heroImages.length).padStart(2, "0")}
            </div>

          </div>
        </div>
      </section>

      {/* ================= BRAND VALUES ================= */}

      <section className="mx-auto w-full max-w-[1800px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: "✧",
              title: "Thoughtfully Selected",
              description: "Products worth discovering",
            },
            {
              icon: "◇",
              title: "Quality First",
              description: "Everyday essentials",
            },
            {
              icon: "♡",
              title: "Made for You",
              description: "Find your personal style",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="group flex items-center gap-5 rounded-3xl border border-white/70 bg-white/50 p-7 shadow-[8px_8px_20px_rgba(0,0,0,0.07),-6px_-6px_18px_rgba(255,255,255,0.8)] backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:shadow-xl dark:border-white/10 dark:bg-white/[0.04]"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-purple-200 text-3xl text-violet-700 shadow-md dark:from-violet-900/50 dark:to-purple-900/50 dark:text-violet-300">
                {item.icon}
              </span>

              <div>
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-stone-500 dark:text-gray-400">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= BEST SELLERS CAROUSEL ================= */}

      {!loading && !error && bestSellers.length > 0 && (
        <section className="mx-auto w-full max-w-[1800px] px-4 pt-20 pb-16 sm:px-6 lg:px-10">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-700 dark:text-violet-400">
                Customer Favorites
              </p>

              <h2 className="mt-4 font-serif text-4xl italic md:text-5xl">
                Best Sellers
              </h2>

              <p className="mt-4 text-sm text-stone-500 dark:text-gray-400">
                Discover our handpicked favorites.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => scrollBestSellers("prev")}
                aria-label="Previous best sellers"
                className="flex h-12 w-12 items-center justify-center rounded-full border border-white/70 bg-white/60 text-xl text-violet-700 shadow-lg backdrop-blur-xl transition hover:-translate-y-1 hover:bg-violet-100 dark:border-white/10 dark:bg-white/5 dark:text-violet-300 dark:hover:bg-violet-900"
              >
                ←
              </button>

              <button
                type="button"
                onClick={() => scrollBestSellers("next")}
                aria-label="Next best sellers"
                className="flex h-12 w-12 items-center justify-center rounded-full border border-white/70 bg-white/60 text-xl text-violet-700 shadow-lg backdrop-blur-xl transition hover:-translate-y-1 hover:bg-violet-100 dark:border-white/10 dark:bg-white/5 dark:text-violet-300 dark:hover:bg-violet-900"
              >
                →
              </button>
            </div>
          </div>

          <div
            ref={bestSellerRef}
            className="flex snap-x snap-mandatory gap-7 overflow-x-auto scroll-smooth pb-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {bestSellers.map((product) => (
              <Link
                key={product._id}
                to={`/products/${product._id}`}
                className="group w-[300px] flex-shrink-0 snap-start sm:w-[340px] lg:w-[360px]"
              >
                <div className="h-full overflow-hidden rounded-[2rem] border border-white/80 bg-white/50 p-2 shadow-[9px_9px_22px_rgba(0,0,0,0.08),-7px_-7px_18px_rgba(255,255,255,0.9)] backdrop-blur-xl transition duration-500 group-hover:-translate-y-2 group-hover:shadow-xl dark:border-white/10 dark:bg-white/[0.04]">
                  <div className="relative h-[380px] overflow-hidden rounded-[1.5rem] bg-stone-100 sm:h-[430px] lg:h-[460px] dark:bg-gray-900">
                    <img
                      src={getImageUrl(
                        product.image || product.images?.[0]
                      )}
                      alt={product.name || "Product"}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      onError={handleImageError}
                    />

                    <div className="hidden h-full w-full items-center justify-center">
                      <span className="text-7xl">🛍️</span>
                    </div>

                    <div className="absolute left-5 top-5 rounded-full border border-white/40 bg-white/85 px-5 py-3 text-xs font-bold uppercase tracking-widest text-violet-800 shadow-lg backdrop-blur-xl">
                      ★ Best Seller
                    </div>

                    <div className="absolute inset-x-5 bottom-5 translate-y-16 rounded-full border border-white/50 bg-white/85 py-4 text-center text-sm font-bold uppercase tracking-widest text-stone-900 opacity-0 shadow-xl backdrop-blur-xl transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      View Product →
                    </div>
                  </div>

                  <div className="px-5 pb-6 pt-6">
                    {product.brand && (
                      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-stone-500 dark:text-gray-400">
                        {product.brand}
                      </p>
                    )}

                    <h3 className="line-clamp-2 min-h-[52px] text-lg font-semibold text-stone-900 transition group-hover:text-violet-700 dark:text-white dark:group-hover:text-violet-400">
                      {product.name}
                    </h3>

                    <div className="mt-4 flex items-center gap-3">
                      <div
                        className="flex gap-1 text-xl text-amber-400"
                        aria-label="5 out of 5 stars"
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span key={star}>★</span>
                        ))}
                      </div>

                      <span className="text-sm font-bold text-stone-700 dark:text-gray-300">
                        5/5
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-stone-400 dark:text-gray-500">
                      Five-star featured pick
                    </p>

                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-xl font-bold text-violet-800 dark:text-violet-400">
                        {formatPrice(
                          product.price,
                          product.currency || "INR"
                        )}
                      </span>

                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-100 text-lg text-violet-700 shadow-md transition group-hover:bg-violet-700 group-hover:text-white dark:bg-violet-900/50 dark:text-violet-300">
                        →
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <p className="mt-2 text-center text-xs text-stone-400 dark:text-gray-500">
            ← Swipe or use the arrows to explore →
          </p>
        </section>
      )}

      {/* ================= PRODUCT SEARCH ================= */}

      <section className="mx-auto w-full max-w-[1800px] px-4 pt-16 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-700 dark:text-violet-400">
            Find Your Favorites
          </p>

          <h2 className="mt-4 font-serif text-4xl italic md:text-5xl">
            What are you looking for?
          </h2>

          <form
            onSubmit={handleSearch}
            className="mt-9 flex items-center gap-3 rounded-full border border-white/80 bg-white/60 p-2 shadow-[inset_5px_5px_12px_rgba(0,0,0,0.06),inset_-5px_-5px_12px_rgba(255,255,255,0.9),5px_5px_20px_rgba(0,0,0,0.06)] backdrop-blur-xl focus-within:border-violet-300 dark:border-white/10 dark:bg-white/[0.05]"
          >
            <span className="pl-4 text-2xl text-violet-500">⌕</span>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search fashion, accessories, lifestyle..."
              className="min-w-0 flex-1 bg-transparent py-4 text-sm outline-none placeholder:text-stone-400 dark:text-white"
            />

            <button
              type="submit"
              className="rounded-full bg-gradient-to-br from-violet-600 to-violet-800 px-7 py-4 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* ================= PRODUCTS SECTION ================= */}

      <section
        id="products-section"
        className="mx-auto w-full max-w-[1800px] px-4 py-24 sm:px-6 lg:px-10"
      >
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-violet-700 dark:text-violet-400">
              The Collection
            </p>

            <h2 className="mt-4 font-serif text-4xl italic md:text-5xl">
              {search.trim() ? "Search Results" : "Explore Our Products"}
            </h2>

            <p className="mt-4 text-sm text-stone-500 dark:text-gray-400">
              Discover pieces you'll love to make your own.
            </p>
          </div>

          {!search.trim() && (
            <Link
              to="/shop"
              className="rounded-full bg-violet-700 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-violet-800"
            >
              View All Products →
            </Link>
          )}
        </div>

        {!loading && !error && products.length > 0 && (
          <p className="mb-8 text-sm text-stone-500 dark:text-gray-400">
            Showing{" "}
            <span className="font-semibold text-violet-700 dark:text-violet-400">
              {displayedProducts.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-stone-900 dark:text-white">
              {products.length}
            </span>{" "}
            products
          </p>
        )}

        {/* Loading Skeleton */}

        {loading && (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((item) => (
              <div key={item} className="animate-pulse">
                <div className="aspect-[4/5] rounded-3xl bg-stone-200 dark:bg-gray-800" />
                <div className="mt-4 h-4 w-3/4 rounded bg-stone-200 dark:bg-gray-800" />
                <div className="mt-3 h-4 w-1/3 rounded bg-stone-200 dark:bg-gray-800" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}

        {error && (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
            {error}
          </div>
        )}

        {/* Empty Products */}

        {!loading && !error && products.length === 0 && (
          <div className="rounded-3xl border border-white/70 bg-white/50 px-6 py-20 text-center shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
            <span className="text-5xl">⌕</span>

            <h3 className="mt-5 text-xl font-semibold">
              No products found
            </h3>

            <p className="mt-3 text-sm text-stone-500 dark:text-gray-400">
              Try searching with a different product name.
            </p>
          </div>
        )}

        {/* Product Grid */}

        {!loading && !error && displayedProducts.length > 0 && (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {displayedProducts.map((product) => (
              <Link
                key={product._id}
                to={`/products/${product._id}`}
                className="group"
              >
                <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/50 p-2 shadow-[9px_9px_22px_rgba(0,0,0,0.08),-7px_-7px_18px_rgba(255,255,255,0.9)] backdrop-blur-xl transition duration-500 group-hover:-translate-y-2 group-hover:shadow-[14px_14px_30px_rgba(0,0,0,0.13)] dark:border-white/10 dark:bg-white/[0.04] dark:shadow-[8px_8px_20px_rgba(0,0,0,0.3)]">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-stone-100 dark:bg-gray-900">
                    <img
                      src={getImageUrl(
                        product.image || product.images?.[0]
                      )}
                      alt={product.name || "Product"}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
                      onError={handleImageError}
                    />

                    <div className="hidden h-full w-full items-center justify-center">
                      <span className="text-6xl">🛍️</span>
                    </div>

                    <div className="absolute inset-x-4 bottom-4 translate-y-20 rounded-full border border-white/50 bg-white/70 py-4 text-center text-xs font-bold uppercase tracking-widest text-stone-900 opacity-0 shadow-xl backdrop-blur-xl transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      View Product →
                    </div>
                  </div>

                  <div className="px-4 pb-5 pt-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="line-clamp-2 font-semibold text-stone-900 transition group-hover:text-violet-700 dark:text-white dark:group-hover:text-violet-400">
                        {product.name}
                      </h3>

                      <span className="whitespace-nowrap text-sm font-bold text-violet-800 dark:text-violet-400">
                        {formatPrice(
                          product.price,
                          product.currency || "INR"
                        )}
                      </span>
                    </div>

                    {product.brand && (
                      <p className="mt-3 text-xs uppercase tracking-[0.2em] text-stone-500 dark:text-gray-400">
                        {product.brand}
                      </p>
                    )}

                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-xs font-medium text-stone-500 dark:text-gray-400">
                        Explore Collection
                      </span>

                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-violet-700 shadow-md transition group-hover:bg-violet-700 group-hover:text-white dark:bg-violet-900/50 dark:text-violet-300">
                        →
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <p className="mt-8 text-center text-xs text-stone-500 dark:text-gray-400">
            Showing the first {displayedProducts.length} products
          </p>
        )}
      </section>

      {/* ================= PROMOTIONAL SECTION ================= */}

      <section className="mx-auto w-full max-w-[1800px] px-4 pb-24 sm:px-6 lg:px-10">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-white/60 bg-gradient-to-br from-[#eee8f7] via-[#e8e1f0] to-[#e5dced] px-8 py-20 text-center shadow-[15px_15px_35px_rgba(0,0,0,0.08),-10px_-10px_30px_rgba(255,255,255,0.8)] dark:border-white/10 dark:from-gray-900 dark:via-[#1b1930] dark:to-[#251b38]">
          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-violet-300/40 blur-[90px]" />

          <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-purple-300/40 blur-[90px]" />

          <div className="relative">
            <span className="inline-flex rounded-full border border-white/70 bg-white/50 px-6 py-3 text-xs font-bold uppercase tracking-[0.3em] text-violet-800 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:text-violet-300">
              A Little Something Special
            </span>

            <h2 className="mx-auto mt-7 max-w-3xl font-serif text-4xl italic leading-tight text-stone-900 md:text-6xl dark:text-white">
              Good finds make everyday moments better.
            </h2>

            <p className="mx-auto mt-6 max-w-lg text-sm leading-8 text-stone-600 dark:text-gray-400">
              Take a look around and discover something that feels
              just right for you.
            </p>

            <Link
              to="/shop"
              className="mt-9 inline-flex items-center gap-3 rounded-full border border-violet-700 bg-gradient-to-br from-violet-600 to-violet-800 px-9 py-4 text-sm font-bold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl"
            >
              Start Shopping
              <span>→</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}