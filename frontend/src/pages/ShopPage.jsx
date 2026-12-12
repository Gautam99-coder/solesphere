import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";
import { ProductCard, ProductSkeletons } from "../components/ProductCard";
import { BRAND_DIRECTORY, COLOR_SWATCHES, PRICE_RANGES } from "../data/storefrontData";
import { MOCK_PRODUCTS, filterMockProducts } from "../data/mockProducts";

const GENDERS = ["Men", "Women", "Kids", "Unisex"];
const CATEGORIES = ["Sneakers", "Running", "Casual", "Formal", "Sports", "Sandals", "Boots"];
const OCCASIONS = ["Casual", "Streetwear", "Everyday", "Sports", "Formal", "Party"];
const SIZES = ["6", "7", "8", "9", "10", "11"];

export default function ShopPage({ newArrivals = false }) {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [usingDemoData, setUsingDemoData] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const gender = params.get("gender") || "";
  const category = params.get("category") || "";
  const brand = params.get("brand") || "";
  const occasion = params.get("occasion") || "";
  const color = params.get("color") || "";
  const size = params.get("size") || "";
  const search = params.get("search") || "";
  const minPrice = params.get("minPrice") || "";
  const maxPrice = params.get("maxPrice") || "";
  const onSale = params.get("onSale") || "";
  const featured = params.get("featured") || "";
  const sort = newArrivals ? "newest" : params.get("sort") || "newest";

  useEffect(() => {
    let active = true;
    setLoading(true);

    const queryObj = {
      limit: 36,
      gender: gender || undefined,
      category: category || undefined,
      brand: brand || undefined,
      occasion: occasion || undefined,
      color: color || undefined,
      size: size || undefined,
      search: search || undefined,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      onSale: onSale || undefined,
      featured: featured || undefined,
      sort,
    };

    api
      .get("/products", { params: queryObj })
      .then(({ data }) => {
        if (!active) return;
        const apiList = data.products || [];
        if (apiList.length > 0) {
          setProducts(apiList);
          setTotalCount(data.pagination?.totalProducts ?? apiList.length);
          setUsingDemoData(false);
        } else {
          const mockList = filterMockProducts(MOCK_PRODUCTS, {
            gender,
            category,
            brand,
            occasion,
            color,
            size,
            search,
            minPrice,
            maxPrice,
            onSale,
            featured,
            sort,
          });
          setProducts(mockList);
          setTotalCount(mockList.length);
          setUsingDemoData(true);
        }
      })
      .catch(() => {
        if (!active) return;
        const mockList = filterMockProducts(MOCK_PRODUCTS, {
          gender,
          category,
          brand,
          occasion,
          color,
          size,
          search,
          minPrice,
          maxPrice,
          onSale,
          featured,
          sort,
        });
        setProducts(mockList);
        setTotalCount(mockList.length);
        setUsingDemoData(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [gender, category, brand, occasion, color, size, search, minPrice, maxPrice, onSale, featured, sort]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  const toggleMultiParam = (key, value) => {
    const current = (params.get(key) || "").split(",").filter(Boolean);
    const exists = current.some((v) => v.toLowerCase() === value.toLowerCase());
    const nextList = exists
      ? current.filter((v) => v.toLowerCase() !== value.toLowerCase())
      : [...current, value];
    setParam(key, nextList.join(","));
  };

  const isMultiSelected = (key, value) =>
    (params.get(key) || "")
      .split(",")
      .some((v) => v.trim().toLowerCase() === value.toLowerCase());

  const applyPriceRange = (min, max) => {
    const next = new URLSearchParams(params);
    if (min) next.set("minPrice", min);
    else next.delete("minPrice");
    if (max) next.set("maxPrice", max);
    else next.delete("maxPrice");
    setParams(next);
  };

  const clearAll = () => {
    setParams({});
  };

  const activeChips = [];
  if (gender) activeChips.push({ key: "gender", label: `Gender: ${gender}` });
  if (category) activeChips.push({ key: "category", label: `Type: ${category}` });
  if (brand) activeChips.push({ key: "brand", label: `Brand: ${brand}` });
  if (occasion) activeChips.push({ key: "occasion", label: `Occasion: ${occasion}` });
  if (color) activeChips.push({ key: "color", label: `Colour: ${color}` });
  if (size) activeChips.push({ key: "size", label: `Size: ${size}` });
  if (minPrice || maxPrice) {
    activeChips.push({
      key: "price",
      label: `Price: ${minPrice ? `₹${minPrice}` : "₹0"} – ${maxPrice ? `₹${maxPrice}` : "Any"}`,
      clear: () => applyPriceRange("", ""),
    });
  }
  if (onSale === "true") activeChips.push({ key: "onSale", label: "On Sale" });
  if (featured === "true") activeChips.push({ key: "featured", label: "Featured" });
  if (search) activeChips.push({ key: "search", label: `Search: “${search}”` });

  const headingTitle = newArrivals
    ? "New arrivals."
    : search
    ? `Search: “${search}”`
    : onSale === "true"
    ? "Archive Sale."
    : gender
    ? `${gender}'s Footwear.`
    : category
    ? `${category}.`
    : brand
    ? `${brand}.`
    : "Find your next pair.";

  const kicker = newArrivals
    ? "Just landed"
    : onSale === "true"
    ? "Limited-time markdowns"
    : featured === "true"
    ? "Featured collection"
    : "SoleSphere Storefront";

  return (
    <main className="page-shell shop-page">
      <div className="page-heading">
        <span className="eyebrow orange">{kicker}</span>
        <h1>{headingTitle}</h1>
      </div>

      <div className="shop-banner">
        <span>SOLESPHERE / CURATED TO MOVE</span>
        <p>Find your pace. Filter by style, brand, occasion, colour, and price.</p>
      </div>

      <div className="shop-toolbar">
        <div className="shop-toolbar-left">
          <span>
            {totalCount} {totalCount === 1 ? "style" : "styles"}
            {usingDemoData ? " · Demo catalog" : ""}
          </span>
          <button
            type="button"
            className="filter-toggle-btn"
            onClick={() => setFiltersOpen(!filtersOpen)}
          >
            {filtersOpen ? "Hide filters ✕" : `Filters ${activeChips.length ? `(${activeChips.length})` : ""}`}
          </button>
        </div>

        <div className="shop-sort-wrap">
          <label htmlFor="shop-sort">Sort by</label>
          <select
            id="shop-sort"
            value={sort}
            onChange={(e) => setParam("sort", e.target.value)}
            disabled={newArrivals}
          >
            <option value="newest">Latest Drops</option>
            <option value="popular">Best Sellers</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {activeChips.length > 0 && (
        <div className="active-filter-chips">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className="filter-chip"
              onClick={() => (chip.clear ? chip.clear() : setParam(chip.key, ""))}
            >
              {chip.label} <span>✕</span>
            </button>
          ))}
          <button type="button" className="clear-all-link" onClick={clearAll}>
            Clear all
          </button>
        </div>
      )}

      <div className="shop-layout">
        <aside className={`filter-sidebar ${filtersOpen ? "is-open" : ""}`}>
          <div className="filter-sidebar-head">
            <h3>FILTERS</h3>
            {activeChips.length > 0 && (
              <button type="button" onClick={clearAll}>Reset</button>
            )}
          </div>

          {/* Gender */}
          <div className="filter-group">
            <h4>GENDER</h4>
            <div className="filter-pill-grid">
              {GENDERS.map((g) => (
                <button
                  key={g}
                  type="button"
                  className={isMultiSelected("gender", g) ? "selected" : ""}
                  onClick={() => toggleMultiParam("gender", g)}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Category / Shoe Type */}
          <div className="filter-group">
            <h4>SHOE TYPE</h4>
            <div className="filter-check-list">
              {CATEGORIES.map((c) => (
                <label key={c}>
                  <input
                    type="checkbox"
                    checked={isMultiSelected("category", c)}
                    onChange={() => toggleMultiParam("category", c)}
                  />
                  <span>{c}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Brands */}
          <div className="filter-group">
            <h4>BRANDS</h4>
            <div className="filter-check-list">
              {BRAND_DIRECTORY.map((b) => (
                <label key={b.name}>
                  <input
                    type="checkbox"
                    checked={isMultiSelected("brand", b.name)}
                    onChange={() => toggleMultiParam("brand", b.name)}
                  />
                  <span>{b.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="filter-group">
            <h4>PRICE</h4>
            <div className="filter-price-presets">
              {PRICE_RANGES.map((r) => {
                const active = minPrice === r.min && maxPrice === r.max;
                return (
                  <button
                    key={r.label}
                    type="button"
                    className={active ? "selected" : ""}
                    onClick={() =>
                      active ? applyPriceRange("", "") : applyPriceRange(r.min, r.max)
                    }
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>
            <div className="filter-price-inputs">
              <input
                type="number"
                min="0"
                placeholder="Min ₹"
                value={minPrice}
                onChange={(e) => setParam("minPrice", e.target.value)}
              />
              <span>–</span>
              <input
                type="number"
                min="0"
                placeholder="Max ₹"
                value={maxPrice}
                onChange={(e) => setParam("maxPrice", e.target.value)}
              />
            </div>
          </div>

          {/* Colour */}
          <div className="filter-group">
            <h4>COLOUR</h4>
            <div className="filter-color-grid">
              {COLOR_SWATCHES.map((sw) => (
                <button
                  key={sw.name}
                  type="button"
                  className={isMultiSelected("color", sw.name) ? "selected" : ""}
                  onClick={() => toggleMultiParam("color", sw.name)}
                >
                  <span
                    className="color-dot"
                    style={{
                      background: sw.hex,
                      border: sw.border ? "1px solid #ccc" : "none",
                    }}
                  />
                  {sw.name}
                </button>
              ))}
            </div>
          </div>

          {/* Size */}
          <div className="filter-group">
            <h4>SIZE (UK)</h4>
            <div className="filter-size-grid">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={isMultiSelected("size", s) ? "selected" : ""}
                  onClick={() => toggleMultiParam("size", s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Occasion */}
          <div className="filter-group">
            <h4>OCCASION</h4>
            <div className="filter-pill-grid">
              {OCCASIONS.map((occ) => (
                <button
                  key={occ}
                  type="button"
                  className={isMultiSelected("occasion", occ) ? "selected" : ""}
                  onClick={() => toggleMultiParam("occasion", occ)}
                >
                  {occ}
                </button>
              ))}
            </div>
          </div>

          {/* Sale Toggle */}
          <div className="filter-group">
            <label className="filter-sale-toggle">
              <input
                type="checkbox"
                checked={onSale === "true"}
                onChange={(e) => setParam("onSale", e.target.checked ? "true" : "")}
              />
              <span>On Sale / Discounted Only</span>
            </label>
          </div>
        </aside>

        <div className="shop-results">
          {loading ? (
            <ProductSkeletons count={8} grid />
          ) : products.length ? (
            <div className="product-grid shop-product-grid">
              {products.map((p, i) => (
                <ProductCard key={p._id} product={p} index={i} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>No pairs match these filters.</h2>
              <p>Try removing a filter or resetting to browse the full catalog.</p>
              <button type="button" className="button button-orange" onClick={clearAll}>
                Reset all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
