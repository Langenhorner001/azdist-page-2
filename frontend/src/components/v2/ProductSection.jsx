import React, { useEffect, useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { MessageCircle, Search, Frown } from "lucide-react";
import { CATEGORIES, waUrl } from "./constants";
import { trackCatalogFilter, trackProductInquiry } from "../../utils/analytics";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const FALLBACK_IMG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><rect width='100%' height='100%' fill='%23f5f5f4'/><text x='50%' y='50%' font-family='sans-serif' font-size='14' fill='%2378716c' text-anchor='middle' dy='.3em'>Image unavailable</text></svg>";

const formatCategory = (c) =>
  c
    .split("-")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");

const ProductCard = ({ product, index }) => {
  const [imgErr, setImgErr] = useState(false);

  const wa = waUrl(
    `Hello AZ Distribution, I'm interested in: ${product.product_name}. Please share wholesale pricing & availability.`
  );

  // Truthful badges only — derived from real data
  const isOutOfStock =
    (product.stock_status && product.stock_status.toLowerCase() === "out of stock") ||
    product.stock === 0;
  const isLowStock =
    !isOutOfStock && typeof product.stock === "number" && product.stock > 0 && product.stock <= 10;

  const hasPrice =
    product.price && product.price !== "Contact for pricing" && product.price.trim() !== "";

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.3) }}
      className="group relative flex flex-col bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 overflow-hidden hover:shadow-lg hover:-translate-y-1 hover:border-stone-300 dark:hover:border-stone-700 transition-all"
      data-testid={`product-card-${product.id}`}
    >
      {/* Image */}
      <div
        className="relative bg-stone-100 dark:bg-stone-800 overflow-hidden"
        style={{ aspectRatio: "1 / 1" }}
      >
        {/* Status badge top-left */}
        {isOutOfStock ? (
          <span className="absolute top-2.5 left-2.5 z-10 px-2 py-1 rounded-full bg-stone-900/85 text-white text-[10px] font-bold tracking-wide">
            Out of stock
          </span>
        ) : isLowStock ? (
          <span className="absolute top-2.5 left-2.5 z-10 px-2 py-1 rounded-full bg-rose-500 text-white text-[10px] font-bold tracking-wide">
            Only {product.stock} left
          </span>
        ) : null}

        {/* Category pill top-right */}
        <span className="absolute top-2.5 right-2.5 z-10 px-2 py-1 rounded-full bg-white/95 dark:bg-stone-950/90 backdrop-blur text-[10px] font-bold tracking-wide text-stone-700 dark:text-stone-200 border border-stone-200/70 dark:border-stone-700">
          {formatCategory(product.category)}
        </span>

        <img
          src={imgErr ? FALLBACK_IMG : product.image_url}
          alt={`${product.product_name} — wholesale ${formatCategory(product.category)} from AZ Distribution`}
          loading="lazy"
          decoding="async"
          width={400}
          height={400}
          onError={() => setImgErr(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-3.5 sm:p-4">
        <h3 className="font-display font-bold text-[14px] sm:text-[15px] leading-snug text-stone-900 dark:text-white line-clamp-2 min-h-[2.5rem]">
          {product.product_name}
        </h3>

        {product.description ? (
          <p className="mt-1.5 text-[12px] text-stone-500 dark:text-stone-400 line-clamp-2 min-h-[2rem]">
            {product.description}
          </p>
        ) : null}

        {/* Price line */}
        <div className="mt-3 flex items-baseline gap-2 flex-wrap">
          {hasPrice ? (
            <span
              className="font-display font-extrabold text-[16px] sm:text-[17px] text-stone-900 dark:text-white"
              data-testid={`product-price-${product.id}`}
            >
              {product.price}
            </span>
          ) : (
            <span className="font-display font-bold text-[14px] text-stone-700 dark:text-stone-200">
              Contact for pricing
            </span>
          )}
          <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded">
            Bulk Pricing
          </span>
        </div>

        {/* CTA */}
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackProductInquiry(product.id, product.product_name, product.category)
          }
          className="mt-3.5 inline-flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-full bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-[12.5px] font-semibold hover:bg-orange-600 dark:hover:bg-amber-400 dark:hover:text-stone-900 transition-colors"
          data-testid={`product-order-btn-${product.id}`}
        >
          <MessageCircle size={14} />
          Order on WhatsApp
        </a>
      </div>
    </motion.article>
  );
};

const SkeletonCard = () => (
  <div className="rounded-2xl border border-stone-200 dark:border-stone-800 overflow-hidden bg-white dark:bg-stone-900 animate-pulse">
    <div className="aspect-square bg-stone-100 dark:bg-stone-800" />
    <div className="p-4 space-y-3">
      <div className="h-3.5 bg-stone-100 dark:bg-stone-800 rounded w-4/5" />
      <div className="h-3 bg-stone-100 dark:bg-stone-800 rounded w-2/3" />
      <div className="h-9 bg-stone-100 dark:bg-stone-800 rounded-full" />
    </div>
  </div>
);

const ProductSection = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCat, setActiveCat] = useState("all");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const url =
        activeCat === "all"
          ? `${BACKEND_URL}/api/products`
          : `${BACKEND_URL}/api/products?category=${encodeURIComponent(activeCat)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [activeCat]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    if (!query.trim()) return products;
    const q = query.toLowerCase().trim();
    return products.filter(
      (p) =>
        (p.product_name || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q)
    );
  }, [products, query]);

  return (
    <section
      id="products"
      className="bg-white dark:bg-stone-950 py-14 sm:py-20"
      data-testid="product-section"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <p className="text-[12px] font-bold tracking-wide uppercase text-orange-600 dark:text-amber-400">
              Featured Catalog
            </p>
            <h2 className="mt-2 font-display font-extrabold text-3xl sm:text-4xl text-stone-900 dark:text-white tracking-tight">
              Our{" "}
              <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 bg-clip-text text-transparent">
                Premium Products
              </span>
            </h2>
            <p className="mt-2 text-[14px] text-stone-500 dark:text-stone-400 max-w-xl">
              50+ imported snacks, sweets and dry fruits — wholesale pricing
              for retailers & bulk buyers across Pakistan.
            </p>
          </div>

          {/* Search */}
          <div className="relative sm:max-w-xs w-full">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products…"
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-[14px] text-stone-800 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500/40"
              data-testid="product-search-input"
              aria-label="Search products"
            />
          </div>
        </div>

        {/* Category chips */}
        <div
          className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 snap-x scrollbar-thin"
          data-testid="category-chips"
        >
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setActiveCat(c.id);
                trackCatalogFilter(c.id);
              }}
              className={`shrink-0 snap-start px-4 py-2 rounded-full text-[13px] font-semibold transition-all border ${
                activeCat === c.id
                  ? "bg-stone-900 dark:bg-white text-white dark:text-stone-900 border-stone-900 dark:border-white shadow-sm"
                  : "bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600 hover:text-stone-900 dark:hover:text-white"
              }`}
              data-testid={`category-chip-${c.id}`}
              aria-pressed={activeCat === c.id}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="mt-6 sm:mt-8">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : error ? (
            <div
              className="text-center py-14 px-4 rounded-2xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800"
              data-testid="product-section-error"
            >
              <p className="text-stone-700 dark:text-stone-200 font-semibold">
                Catalog unavailable right now.
              </p>
              <p className="mt-1 text-[13px] text-stone-500 dark:text-stone-400">
                Please try again or contact us on WhatsApp for the latest stock.
              </p>
              <a
                href={waUrl(
                  "Hello AZ Distribution, your website catalog is loading slow — please share the latest product list."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] text-white text-sm font-semibold hover:bg-[#1fb359]"
                data-testid="product-section-error-cta"
              >
                <MessageCircle size={15} /> Chat on WhatsApp
              </a>
            </div>
          ) : filtered.length === 0 ? (
            <div
              className="text-center py-14 px-4 rounded-2xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800"
              data-testid="product-section-empty"
            >
              <Frown
                size={32}
                className="mx-auto text-stone-400 dark:text-stone-500 mb-2"
              />
              <p className="text-stone-700 dark:text-stone-200 font-semibold">
                No products match your search.
              </p>
              <button
                onClick={() => {
                  setQuery("");
                  setActiveCat("all");
                }}
                className="mt-3 text-[13px] font-semibold text-orange-600 dark:text-amber-400 hover:underline"
                data-testid="product-section-clear-filter"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5"
              data-testid="products-grid"
            >
              {filtered.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          )}
        </div>

        {/* Bottom CTA */}
        {!loading && !error && filtered.length > 0 && (
          <div className="mt-10 text-center">
            <p className="text-[13px] text-stone-500 dark:text-stone-400">
              Need a specific product not listed? We carry 500+ SKUs.
            </p>
            <a
              href={waUrl(
                "Hello AZ Distribution, I need the full wholesale catalog with current pricing. Please share."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-stone-900 dark:bg-white text-white dark:text-stone-900 text-sm font-semibold hover:bg-orange-600 dark:hover:bg-amber-400 dark:hover:text-stone-900 transition-colors"
              data-testid="product-section-full-catalog-cta"
            >
              <MessageCircle size={15} />
              Request full catalog
            </a>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductSection;
