import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useShop from "../hooks/useShop";
import api, { messageFrom } from "../services/api";
import BrandLogo from "./BrandLogo";
import {
  BRAND_DIRECTORY,
  COLOR_SWATCHES,
  MEGA_NAV_ITEMS,
  PRICE_RANGES,
} from "../data/storefrontData";
import { MOCK_PRODUCTS } from "../data/mockProducts";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const imageOf = (item) => item?.images?.[0]?.url || item?.image || "";

const CITIES = ["Mumbai", "Delhi NCR", "Bengaluru", "Hyderabad", "Pune", "Chennai", "Kolkata"];

export default function MegaHeader({ storefront }) {
  const { user, cart, wishlist, notify, setUser, setCart, setWishlist } = useShop();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMega, setActiveMega] = useState(null);
  const [mobileExpanded, setMobileExpanded] = useState(null);
  const [locationOpen, setLocationOpen] = useState(false);
  const [city, setCity] = useState(() => localStorage.getItem("solesphere_city") || "Select location");
  const [pincode, setPincode] = useState("");
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchState, setSearchState] = useState("idle");

  const headerRef = useRef(null);
  const hoverTimer = useRef(null);
  const nav = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setActiveMega(null);
        setLocationOpen(false);
        setSearchFocused(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setActiveMega(null);
        setLocationOpen(false);
        setSearchFocused(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    const term = query.trim();
    if (!searchFocused || term.length < 2) {
      return undefined;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearchState("loading");
      try {
        const { data } = await api.get("/products", {
          params: { search: term, limit: 5 },
          signal: controller.signal,
        });
        const list = data.products || [];
        if (list.length > 0) {
          setMatches(list);
        } else {
          const lower = term.toLowerCase();
          setMatches(
            MOCK_PRODUCTS.filter(
              (p) =>
                p.name.toLowerCase().includes(lower) ||
                p.brand.toLowerCase().includes(lower) ||
                p.category.toLowerCase().includes(lower)
            ).slice(0, 5)
          );
        }
        setSearchState("done");
      } catch {
        if (!controller.signal.aborted) {
          const lower = term.toLowerCase();
          setMatches(
            MOCK_PRODUCTS.filter(
              (p) =>
                p.name.toLowerCase().includes(lower) ||
                p.brand.toLowerCase().includes(lower) ||
                p.category.toLowerCase().includes(lower)
            ).slice(0, 5)
          );
          setSearchState("done");
        }
      }
    }, 200);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchFocused]);

  const submitSearch = (event) => {
    event.preventDefault();
    const term = query.trim();
    if (term) {
      nav(`/shop?search=${encodeURIComponent(term)}`);
    } else {
      nav("/shop");
    }
    setSearchFocused(false);
    setActiveMega(null);
    setMobileOpen(false);
  };

  const selectCity = (nextCity) => {
    setCity(nextCity);
    localStorage.setItem("solesphere_city", nextCity);
    setLocationOpen(false);
    notify(`Delivery location set to ${nextCity}`);
  };

  const submitPincode = (e) => {
    e.preventDefault();
    if (pincode.trim().length >= 5) {
      selectCity(`PIN ${pincode.trim()}`);
      setPincode("");
    }
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
      setUser(null);
      setCart({ items: [], totalItems: 0, subtotal: 0 });
      setWishlist([]);
      notify("You’re signed out.");
      nav("/");
    } catch (error) {
      notify(messageFrom(error));
    }
  };

  const openMega = (item) => {
    clearTimeout(hoverTimer.current);
    if (item.type === "direct") {
      setActiveMega(null);
    } else {
      setActiveMega(item.id);
    }
  };

  const scheduleCloseMega = () => {
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setActiveMega(null), 160);
  };

  const activeItem = MEGA_NAV_ITEMS.find((item) => item.id === activeMega);
  const announcement = storefront?.announcementBar;
  const wishlistCount = wishlist.length;
  const cartCount = cart.totalItems || 0;

  const buildPriceUrl = (range, genderParam) => {
    const p = new URLSearchParams();
    if (genderParam) p.set("gender", genderParam);
    if (range.min) p.set("minPrice", range.min);
    if (range.max) p.set("maxPrice", range.max);
    return `/shop?${p.toString()}`;
  };

  const buildColorUrl = (colorName, genderParam) => {
    const p = new URLSearchParams();
    if (genderParam) p.set("gender", genderParam);
    p.set("color", colorName);
    return `/shop?${p.toString()}`;
  };

  return (
    <header
      ref={headerRef}
      className={`mega-header ${scrolled ? "is-scrolled" : ""}`}
      onMouseLeave={scheduleCloseMega}
    >
      {announcement?.enabled && announcement.messages?.length > 0 && (
        <div className="announcement-bar">
          {announcement.messages.slice(0, 3).map((msg, i) => (
            <span key={i}>{msg}</span>
          ))}
        </div>
      )}

      <div className="mega-top-row">
        <div className="mega-top-left">
          <Link
            to="/"
            className="brand"
            aria-label="SoleSphere home"
            onClick={() => setActiveMega(null)}
          >
            <BrandLogo />
          </Link>

          <div className="location-picker-wrap">
            <button
              type="button"
              className="location-pill"
              onClick={() => setLocationOpen(!locationOpen)}
              aria-expanded={locationOpen}
            >
              <span className="loc-pin" aria-hidden="true">⌖</span>
              <span className="loc-label">Deliver to - <b>{city}</b></span>
              <span className="loc-caret">▾</span>
            </button>

            {locationOpen && (
              <div className="location-dropdown">
                <p>Choose your delivery city or pincode</p>
                <form className="pincode-form" onSubmit={submitPincode}>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Enter 6-digit pincode"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                  />
                  <button type="submit">Apply</button>
                </form>
                <div className="city-chips">
                  {CITIES.map((c) => (
                    <button key={c} type="button" onClick={() => selectCity(c)}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mega-search-wrap">
          <form className="mega-search-form" role="search" onSubmit={submitSearch}>
            <span className="search-icon-inline" aria-hidden="true">⌕</span>
            <input
              type="search"
              aria-label="Search footwear, brands, occasions"
              placeholder="Search Sneakers, Formal, Nike, Loafers..."
              value={query}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchFocused(true);
              }}
            />
            {query && (
              <button
                type="button"
                className="search-clear-btn"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  setMatches([]);
                }}
              >
                ×
              </button>
            )}
          </form>

          {searchFocused && query.trim().length >= 2 && (
            <div className="mega-search-results" aria-live="polite">
              {searchState === "loading" ? (
                <p className="search-message">Looking for your next pair…</p>
              ) : matches.length === 0 ? (
                <p className="search-message">No pairs found for “{query.trim()}”.</p>
              ) : (
                <>
                  {matches.map((product) => (
                    <Link
                      className="search-result"
                      key={product._id}
                      to={`/product/${product._id}`}
                      onClick={() => setSearchFocused(false)}
                    >
                      <img src={imageOf(product)} alt="" />
                      <span>
                        <b>{product.name}</b>
                        <small>
                          {product.brand} · {money(product.discountPrice ?? product.price)}
                        </small>
                      </span>
                      <span className="search-arrow">→</span>
                    </Link>
                  ))}
                  <button
                    type="button"
                    className="search-view-all"
                    onClick={submitSearch}
                  >
                    View all results for “{query.trim()}” →
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <div className="nav-actions">
          {user ? (
            <div className="profile-menu">
              <Link className="profile-link" to="/profile">
                {user.name?.split(" ")[0] || "Account"}
              </Link>
              <div className="profile-dropdown">
                <Link to="/profile">My profile</Link>
                <Link to="/orders">My orders</Link>
                {user.role === "admin" && <Link to="/admin">Shop Owner Admin</Link>}
                <button type="button" onClick={logout}>Sign out</button>
              </div>
            </div>
          ) : (
            <Link className="sign-in" to="/login">Sign in</Link>
          )}

          <Link
            className="icon-button"
            aria-label={wishlistCount ? `Wishlist, ${wishlistCount} items` : "Wishlist"}
            to={user ? "/wishlist" : "/login"}
          >
            ♡
            {wishlistCount > 0 && <span className="count-badge">{wishlistCount}</span>}
          </Link>

          <Link
            className="icon-button"
            aria-label={cartCount ? `Shopping bag, ${cartCount} items` : "Shopping bag"}
            to={user ? "/cart" : "/login"}
          >
            🛍
            {cartCount > 0 && <span className="count-badge">{cartCount}</span>}
          </Link>

          <button
            type="button"
            className="mobile-toggle"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Desktop Category Bar */}
      <nav className="mega-cat-bar" aria-label="Category navigation">
        {MEGA_NAV_ITEMS.map((item) => {
          const isActive = activeMega === item.id;
          return (
            <div
              key={item.id}
              className={`mega-cat-item ${isActive ? "is-open" : ""} ${item.highlight ? "is-sale" : ""}`}
              onMouseEnter={() => openMega(item)}
            >
              <Link
                to={item.to}
                onClick={(e) => {
                  if (item.type !== "direct" && activeMega !== item.id) {
                    e.preventDefault();
                    setActiveMega(item.id);
                  } else {
                    setActiveMega(null);
                  }
                }}
              >
                {item.label}
              </Link>
            </div>
          );
        })}
      </nav>

      {/* Desktop Mega Menu Dropdown */}
      {activeItem && activeItem.type !== "direct" && (
        <div
          className="mega-dropdown-panel"
          onMouseEnter={() => clearTimeout(hoverTimer.current)}
        >
          {activeItem.type === "columns" && (
            <>
              <div className="mega-columns">
                {activeItem.columns.map((col) => (
                  <div className="mega-col" key={col.heading}>
                    <h4>{col.heading}</h4>
                    <ul>
                      {col.links.map((link) => (
                        <li key={link.label}>
                          <Link
                            to={link.to}
                            onClick={() => setActiveMega(null)}
                          >
                            <span>{link.label}</span>
                            {link.badge && (
                              <em className="mega-badge">{link.badge}</em>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="mega-bottom-filters">
                <div className="mega-filter-group">
                  <h4>SHOP BY PRICE</h4>
                  <div className="mega-price-pills">
                    {PRICE_RANGES.map((range) => (
                      <Link
                        key={range.label}
                        to={buildPriceUrl(range, activeItem.genderParam)}
                        onClick={() => setActiveMega(null)}
                      >
                        {range.label}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mega-filter-group">
                  <h4>SHOP BY COLOUR</h4>
                  <div className="mega-color-pills">
                    {COLOR_SWATCHES.map((swatch) => (
                      <Link
                        key={swatch.name}
                        to={buildColorUrl(swatch.name, activeItem.genderParam)}
                        onClick={() => setActiveMega(null)}
                      >
                        <span
                          className="color-dot"
                          style={{
                            background: swatch.hex,
                            border: swatch.border ? "1px solid #ccc" : "none",
                          }}
                        />
                        {swatch.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeItem.type === "brands" && (
            <div className="mega-brands-grid">
              {BRAND_DIRECTORY.map((brand) => (
                <Link
                  key={brand.name}
                  to={`/shop?brand=${encodeURIComponent(brand.name)}`}
                  className="mega-brand-card"
                  onClick={() => setActiveMega(null)}
                >
                  <div className="mega-brand-box">{brand.mark}</div>
                  <b>{brand.name.toUpperCase()}</b>
                  <small>{brand.tagline}</small>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mobile-drawer">
          <div className="mobile-drawer-list">
            {MEGA_NAV_ITEMS.map((item) => (
              <div key={item.id} className="mobile-nav-group">
                {item.type === "direct" ? (
                  <Link
                    to={item.to}
                    className={`mobile-nav-link ${item.highlight ? "is-sale" : ""}`}
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <>
                    <button
                      type="button"
                      className="mobile-nav-trigger"
                      onClick={() =>
                        setMobileExpanded(mobileExpanded === item.id ? null : item.id)
                      }
                    >
                      <span>{item.label}</span>
                      <span>{mobileExpanded === item.id ? "−" : "+"}</span>
                    </button>
                    {mobileExpanded === item.id && (
                      <div className="mobile-sublinks">
                        <Link
                          to={item.to}
                          className="mobile-view-all"
                          onClick={() => setMobileOpen(false)}
                        >
                          Shop all {item.label} →
                        </Link>
                        {item.type === "columns" &&
                          item.columns.map((col) => (
                            <div key={col.heading} className="mobile-subcol">
                              <h5>{col.heading}</h5>
                              {col.links.map((link) => (
                                <Link
                                  key={link.label}
                                  to={link.to}
                                  onClick={() => setMobileOpen(false)}
                                >
                                  {link.label}
                                </Link>
                              ))}
                            </div>
                          ))}
                        {item.type === "brands" &&
                          BRAND_DIRECTORY.map((b) => (
                            <Link
                              key={b.name}
                              to={`/shop?brand=${encodeURIComponent(b.name)}`}
                              onClick={() => setMobileOpen(false)}
                            >
                              {b.name}
                            </Link>
                          ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
          <div className="mobile-drawer-foot">
            {user ? (
              <>
                <Link to="/profile" onClick={() => setMobileOpen(false)}>My Profile</Link>
                <Link to="/orders" onClick={() => setMobileOpen(false)}>My Orders</Link>
                {user.role === "admin" && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)}>Shop Owner Admin</Link>
                )}
              </>
            ) : (
              <Link to="/login" className="button button-orange" onClick={() => setMobileOpen(false)}>
                Sign in / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
