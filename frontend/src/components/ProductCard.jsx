import { useState } from "react";
import { Link } from "react-router-dom";
import useShop from "../hooks/useShop";
import api, { messageFrom } from "../services/api";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const imageOf = (item) => item?.images?.[0]?.url || item?.image || "";

export function ProductCard({ product, index = 0 }) {
  const { user, wishlist, setWishlist, notify, refreshCart } = useShop();
  const [busy, setBusy] = useState(false);
  const wished = wishlist.some((p) => (p._id || p) === product._id);
  const variant = product.variants?.find((v) => v.stock > 0);
  const isMock = String(product._id || "").startsWith("mock-");

  const toggleWish = async () => {
    if (!user) return notify("Sign in to save your favourites.");
    if (isMock) {
      if (wished) {
        setWishlist(wishlist.filter((p) => p._id !== product._id));
        notify("Removed from wishlist.");
      } else {
        setWishlist([...wishlist, product]);
        notify("Added to wishlist.");
      }
      return;
    }
    try {
      if (wished) {
        await api.delete(`/wishlist/remove/${product._id}`);
        setWishlist(wishlist.filter((p) => p._id !== product._id));
        notify("Removed from wishlist.");
      } else {
        await api.post("/wishlist/add", { productId: product._id });
        setWishlist([...wishlist, product]);
        notify("Added to wishlist.");
      }
    } catch (e) {
      notify(messageFrom(e));
    }
  };

  const add = async () => {
    if (!user) return notify("Sign in to add items to your bag.");
    if (isMock) return notify("Demo catalog item — seed your database to add to live cart.");
    if (!variant) return notify("This style is currently out of stock.");
    setBusy(true);
    try {
      const { data } = await api.post("/cart/add", {
        productId: product._id,
        variantId: variant._id,
        quantity: 1,
      });
      await refreshCart();
      notify(data.message || "Added to your bag.");
    } catch (e) {
      notify(messageFrom(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="product-card" style={{ "--card-index": index }}>
      <div className="product-image">
        <Link to={`/product/${product._id}`}>
          <img
            loading="lazy"
            src={imageOf(product)}
            alt={product.name}
            onError={(e) => {
              if (!e.currentTarget.src.endsWith("/product-placeholder.svg")) {
                e.currentTarget.src = "/product-placeholder.svg";
              }
            }}
          />
        </Link>
        {product.discountPrice && (
          <span className="sale-tag">
            -{Math.round((1 - product.discountPrice / product.price) * 100)}%
          </span>
        )}
        <button
          type="button"
          className={`wish-toggle ${wished ? "active" : ""}`}
          aria-label="Toggle wishlist"
          onClick={toggleWish}
        >
          {wished ? "♥" : "♡"}
        </button>
        <button
          type="button"
          className="quick-add"
          onClick={add}
          disabled={busy}
        >
          {busy ? "Adding…" : "Quick add　+"}
        </button>
      </div>
      <div className="product-meta">
        <div>
          <span className="eyebrow">{product.brand || "SOLESPHERE"}</span>
          <Link to={`/product/${product._id}`} className="product-name">
            {product.name}
          </Link>
        </div>
        <div className="product-price">
          {money(product.discountPrice ?? product.price)}
          {product.discountPrice && <s>{money(product.price)}</s>}
        </div>
      </div>
      <div className="product-sub">
        <span>
          {product.gender && product.gender !== "Unisex"
            ? `${product.gender} · `
            : ""}
          {product.category}
        </span>
        <span>
          {product.ratings > 0
            ? `★ ${product.ratings.toFixed(1)} (${product.numReviews || 0})`
            : "New drop"}
        </span>
      </div>
    </article>
  );
}

export function ProductSkeletons({ count = 4, grid = false }) {
  return (
    <div className={grid ? "product-grid skeleton-grid" : "product-rail skeleton-rail"}>
      {Array.from({ length: count }, (_, index) => (
        <div className="product-skeleton" key={index}>
          <div />
          <i />
          <i />
          <i />
        </div>
      ))}
    </div>
  );
}
