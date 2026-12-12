import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useShop from "../hooks/useShop";
import api, { messageFrom } from "../services/api";
import {
  DEFAULT_STOREFRONT,
  loadLocalStorefrontOverride,
  saveLocalStorefrontOverride,
} from "../data/storefrontData";

const blankSlide = () => ({
  kicker: "SOLESPHERE / NEW DROP",
  title: "STEP INTO",
  highlight: "THE MOMENT.",
  subtitle: "Fresh silhouettes crafted for all-day comfort.",
  imageUrl:
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1600&q=85",
  ctaLabel: "Shop now",
  ctaUrl: "/shop",
  secondaryLabel: "View collection",
  secondaryUrl: "/collections",
  badge: "FEATURED",
  isActive: true,
  order: 0,
});

const blankAd = () => ({
  placement: "mid_page",
  kicker: "LIMITED-TIME AD",
  title: "NEW SEASON ESSENTIALS",
  subtitle: "Discover top-rated pairs with free shipping above ₹1,999.",
  imageUrl:
    "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=1600&q=85",
  ctaLabel: "Shop now",
  ctaUrl: "/shop",
  badge: "AD",
  isActive: true,
});

export default function AdminStorefront({ onStorefrontSaved }) {
  const { notify } = useShop();
  const [config, setConfig] = useState(
    () => loadLocalStorefrontOverride() || DEFAULT_STOREFRONT
  );
  const [busy, setBusy] = useState(false);
  const [activeTab, setActiveTab] = useState("hero");

  useEffect(() => {
    api
      .get("/storefront/admin")
      .then(({ data }) => {
        if (data?.storefront) {
          setConfig(data.storefront);
        }
      })
      .catch(() => {
        // Use local/default config if backend endpoint isn't deployed yet
      });
  }, []);

  const saveConfig = async (nextConfig = config) => {
    setBusy(true);
    saveLocalStorefrontOverride(nextConfig);
    onStorefrontSaved?.(nextConfig);
    try {
      const { data } = await api.put("/storefront/admin", nextConfig);
      if (data?.storefront) {
        setConfig(data.storefront);
        saveLocalStorefrontOverride(data.storefront);
        onStorefrontSaved?.(data.storefront);
      }
      notify("Storefront updated & live!");
    } catch (error) {
      notify(
        `${messageFrom(error)} (Saved locally for this browser preview.)`
      );
    } finally {
      setBusy(false);
    }
  };

  const updateSlide = (idx, field, value) => {
    const next = [...(config.heroSlides || [])];
    next[idx] = { ...next[idx], [field]: value };
    setConfig({ ...config, heroSlides: next });
  };

  const addSlide = () => {
    const next = [
      ...(config.heroSlides || []),
      { ...blankSlide(), order: (config.heroSlides || []).length },
    ];
    setConfig({ ...config, heroSlides: next });
  };

  const removeSlide = (idx) => {
    const next = (config.heroSlides || []).filter((_, i) => i !== idx);
    setConfig({ ...config, heroSlides: next });
  };

  const updateAd = (idx, field, value) => {
    const next = [...(config.adBanners || [])];
    next[idx] = { ...next[idx], [field]: value };
    setConfig({ ...config, adBanners: next });
  };

  const addAd = () => {
    setConfig({
      ...config,
      adBanners: [...(config.adBanners || []), blankAd()],
    });
  };

  const removeAd = (idx) => {
    setConfig({
      ...config,
      adBanners: (config.adBanners || []).filter((_, i) => i !== idx),
    });
  };

  const popup = config.popupAd || DEFAULT_STOREFRONT.popupAd;
  const announcement = config.announcementBar || DEFAULT_STOREFRONT.announcementBar;
  const sections = config.homeSections || DEFAULT_STOREFRONT.homeSections;

  return (
    <main className="page-shell">
      <div className="page-heading">
        <span className="eyebrow orange">Shop Owner Controls</span>
        <h1>Storefront, Ads & Popups.</h1>
      </div>

      <div className="admin-quick-links" style={{ display: "flex", gap: "18px", marginBottom: "22px", flexWrap: "wrap" }}>
        <Link to="/admin">← Orders & Products</Link>
        <Link to="/admin/campaigns">Campaigns & Offers ↗</Link>
        <Link to="/admin/returns">Returns ↗</Link>
        <Link to="/">Preview Live Storefront ↗</Link>
      </div>

      <div className="admin-tabs">
        <button
          type="button"
          className={activeTab === "hero" ? "selected" : ""}
          onClick={() => setActiveTab("hero")}
        >
          Hero Carousel ({(config.heroSlides || []).length})
        </button>
        <button
          type="button"
          className={activeTab === "popup" ? "selected" : ""}
          onClick={() => setActiveTab("popup")}
        >
          Popup Ad
        </button>
        <button
          type="button"
          className={activeTab === "ads" ? "selected" : ""}
          onClick={() => setActiveTab("ads")}
        >
          Ad Banners ({(config.adBanners || []).length})
        </button>
        <button
          type="button"
          className={activeTab === "sections" ? "selected" : ""}
          onClick={() => setActiveTab("sections")}
        >
          Sections & Top Bar
        </button>
      </div>

      {activeTab === "hero" && (
        <div className="admin-form">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
            <h2>Hero Carousel Slides</h2>
            <button type="button" className="button button-outline" onClick={addSlide}>
              + Add Slide
            </button>
          </div>

          {(config.heroSlides || []).map((slide, idx) => (
            <div key={slide._id || idx} className="storefront-edit-block">
              <div className="storefront-block-head">
                <strong>Slide #{idx + 1}</strong>
                <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
                  <label className="admin-check">
                    <input
                      type="checkbox"
                      checked={slide.isActive !== false}
                      onChange={(e) => updateSlide(idx, "isActive", e.target.checked)}
                    />
                    Active
                  </label>
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => removeSlide(idx)}
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div className="form-grid">
                <label>
                  Kicker
                  <input
                    value={slide.kicker || ""}
                    onChange={(e) => updateSlide(idx, "kicker", e.target.value)}
                  />
                </label>
                <label>
                  Badge
                  <input
                    value={slide.badge || ""}
                    onChange={(e) => updateSlide(idx, "badge", e.target.value)}
                  />
                </label>
                <label>
                  Title Line 1
                  <input
                    value={slide.title || ""}
                    onChange={(e) => updateSlide(idx, "title", e.target.value)}
                  />
                </label>
                <label>
                  Title Line 2 (Highlight)
                  <input
                    value={slide.highlight || ""}
                    onChange={(e) => updateSlide(idx, "highlight", e.target.value)}
                  />
                </label>
                <label className="wide">
                  Subtitle
                  <input
                    value={slide.subtitle || ""}
                    onChange={(e) => updateSlide(idx, "subtitle", e.target.value)}
                  />
                </label>
                <label className="wide">
                  Image URL
                  <input
                    value={slide.imageUrl || ""}
                    onChange={(e) => updateSlide(idx, "imageUrl", e.target.value)}
                  />
                </label>
                <label>
                  Primary CTA Label
                  <input
                    value={slide.ctaLabel || ""}
                    onChange={(e) => updateSlide(idx, "ctaLabel", e.target.value)}
                  />
                </label>
                <label>
                  Primary CTA Link
                  <input
                    value={slide.ctaUrl || ""}
                    onChange={(e) => updateSlide(idx, "ctaUrl", e.target.value)}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "popup" && (
        <div className="admin-form">
          <h2>Promotional Popup Modal</h2>
          <div className="form-grid">
            <label className="admin-check wide">
              <input
                type="checkbox"
                checked={popup.enabled !== false}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    popupAd: { ...popup, enabled: e.target.checked },
                  })
                }
              />
              Enable Popup Ad for Visitors
            </label>
            <label>
              Title
              <input
                value={popup.title || ""}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    popupAd: { ...popup, title: e.target.value },
                  })
                }
              />
            </label>
            <label>
              Subtitle / Eyebrow
              <input
                value={popup.subtitle || ""}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    popupAd: { ...popup, subtitle: e.target.value },
                  })
                }
              />
            </label>
            <label className="wide">
              Message
              <textarea
                value={popup.message || ""}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    popupAd: { ...popup, message: e.target.value },
                  })
                }
              />
            </label>
            <label>
              Coupon Code
              <input
                value={popup.couponCode || ""}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    popupAd: { ...popup, couponCode: e.target.value },
                  })
                }
              />
            </label>
            <label>
              Discount Badge
              <input
                value={popup.discountText || ""}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    popupAd: { ...popup, discountText: e.target.value },
                  })
                }
              />
            </label>
            <label className="wide">
              Popup Image URL
              <input
                value={popup.imageUrl || ""}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    popupAd: { ...popup, imageUrl: e.target.value },
                  })
                }
              />
            </label>
            <label>
              Button Label
              <input
                value={popup.ctaLabel || ""}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    popupAd: { ...popup, ctaLabel: e.target.value },
                  })
                }
              />
            </label>
            <label>
              Button Link
              <input
                value={popup.ctaUrl || ""}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    popupAd: { ...popup, ctaUrl: e.target.value },
                  })
                }
              />
            </label>
            <label>
              Delay (Seconds)
              <input
                type="number"
                min="0"
                max="60"
                value={popup.delaySeconds ?? 3}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    popupAd: { ...popup, delaySeconds: Number(e.target.value) },
                  })
                }
              />
            </label>
            <label className="admin-check">
              <input
                type="checkbox"
                checked={popup.showOncePerSession !== false}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    popupAd: { ...popup, showOncePerSession: e.target.checked },
                  })
                }
              />
              Show once per browser session
            </label>
          </div>
          <div style={{ marginTop: "14px" }}>
            <button
              type="button"
              className="button button-outline"
              onClick={() => {
                sessionStorage.removeItem("solesphere_popup_dismissed");
                notify("Popup session reset — refresh or go Home to preview it.");
              }}
            >
              Reset Popup Preview
            </button>
          </div>
        </div>
      )}

      {activeTab === "ads" && (
        <div className="admin-form">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
            <h2>Dynamic Ad Banners</h2>
            <button type="button" className="button button-outline" onClick={addAd}>
              + Add Banner
            </button>
          </div>

          {(config.adBanners || []).map((ad, idx) => (
            <div key={ad._id || idx} className="storefront-edit-block">
              <div className="storefront-block-head">
                <strong>Banner #{idx + 1} ({ad.placement})</strong>
                <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
                  <label className="admin-check">
                    <input
                      type="checkbox"
                      checked={ad.isActive !== false}
                      onChange={(e) => updateAd(idx, "isActive", e.target.checked)}
                    />
                    Active
                  </label>
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => removeAd(idx)}
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div className="form-grid">
                <label>
                  Placement
                  <select
                    value={ad.placement || "mid_page"}
                    onChange={(e) => updateAd(idx, "placement", e.target.value)}
                  >
                    <option value="mid_page">Mid-Page Spotlight</option>
                    <option value="bottom_banner">Bottom Offer Banner</option>
                  </select>
                </label>
                <label>
                  Badge
                  <input
                    value={ad.badge || ""}
                    onChange={(e) => updateAd(idx, "badge", e.target.value)}
                  />
                </label>
                <label>
                  Kicker
                  <input
                    value={ad.kicker || ""}
                    onChange={(e) => updateAd(idx, "kicker", e.target.value)}
                  />
                </label>
                <label>
                  Title
                  <input
                    value={ad.title || ""}
                    onChange={(e) => updateAd(idx, "title", e.target.value)}
                  />
                </label>
                <label className="wide">
                  Subtitle
                  <input
                    value={ad.subtitle || ""}
                    onChange={(e) => updateAd(idx, "subtitle", e.target.value)}
                  />
                </label>
                <label className="wide">
                  Image URL
                  <input
                    value={ad.imageUrl || ""}
                    onChange={(e) => updateAd(idx, "imageUrl", e.target.value)}
                  />
                </label>
                <label>
                  CTA Label
                  <input
                    value={ad.ctaLabel || ""}
                    onChange={(e) => updateAd(idx, "ctaLabel", e.target.value)}
                  />
                </label>
                <label>
                  CTA Link
                  <input
                    value={ad.ctaUrl || ""}
                    onChange={(e) => updateAd(idx, "ctaUrl", e.target.value)}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "sections" && (
        <div className="admin-form">
          <h2>Announcement Bar & Homepage Sections</h2>
          <div className="form-grid">
            <label className="admin-check wide">
              <input
                type="checkbox"
                checked={announcement.enabled !== false}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    announcementBar: { ...announcement, enabled: e.target.checked },
                  })
                }
              />
              Show Top Announcement Bar
            </label>
            <label className="wide">
              Announcement Messages (one per line)
              <textarea
                value={(announcement.messages || []).join("\n")}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    announcementBar: {
                      ...announcement,
                      messages: e.target.value.split("\n").filter(Boolean),
                    },
                  })
                }
              />
            </label>
          </div>

          <h3 style={{ marginTop: "24px", marginBottom: "12px" }}>Toggle Homepage Sections</h3>
          <div className="section-toggles-grid">
            {[
              ["showCollections", "Collections Grid"],
              ["showBrands", "Shop by Brand Strip"],
              ["showNewArrivals", "New Arrivals Rail"],
              ["showBestSellers", "Best Sellers Rail"],
              ["showCraft", "Craft & Details Video"],
              ["showManifesto", "Brand Manifesto"],
              ["showReviews", "Customer Reviews"],
            ].map(([key, label]) => (
              <label key={key} className="admin-check">
                <input
                  type="checkbox"
                  checked={sections[key] !== false}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      homeSections: { ...sections, [key]: e.target.checked },
                    })
                  }
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="checkout-buttons" style={{ maxWidth: "360px", marginTop: "20px" }}>
        <button
          type="button"
          className="button button-orange"
          disabled={busy}
          onClick={() => saveConfig(config)}
        >
          {busy ? "Saving…" : "Save Storefront Changes"}
        </button>
      </div>
    </main>
  );
}
