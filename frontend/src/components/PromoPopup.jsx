import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useShop from "../hooks/useShop";

const SESSION_KEY = "solesphere_popup_dismissed";

export default function PromoPopup({ popup }) {
  const { notify } = useShop();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!popup?.enabled) return undefined;
    if (popup.showOncePerSession && sessionStorage.getItem(SESSION_KEY) === "1") {
      return undefined;
    }
    const delay = Math.max(0, Number(popup.delaySeconds ?? 3)) * 1000;
    const timer = window.setTimeout(() => {
      setVisible(true);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [popup]);

  const close = () => {
    setVisible(false);
    if (popup?.showOncePerSession) {
      sessionStorage.setItem(SESSION_KEY, "1");
    }
  };

  const copyCode = () => {
    if (!popup?.couponCode) return;
    navigator.clipboard?.writeText(popup.couponCode).then(
      () => notify(`Coupon ${popup.couponCode} copied!`),
      () => notify(`Use code ${popup.couponCode} at checkout`)
    );
  };

  if (!visible || !popup?.enabled) return null;

  return (
    <div className="promo-popup-backdrop" role="dialog" aria-modal="true" aria-label={popup.title}>
      <div className="promo-popup-card">
        <button
          type="button"
          className="promo-popup-close"
          aria-label="Close promotional popup"
          onClick={close}
        >
          ✕
        </button>

        {popup.imageUrl && (
          <div className="promo-popup-media">
            <img src={popup.imageUrl} alt={popup.title} />
            {popup.discountText && (
              <span className="promo-popup-badge">{popup.discountText}</span>
            )}
          </div>
        )}

        <div className="promo-popup-body">
          <span className="eyebrow orange">{popup.subtitle || "SPECIAL OFFER"}</span>
          <h2>{popup.title}</h2>
          <p>{popup.message}</p>

          {popup.couponCode && (
            <div className="promo-coupon-box">
              <span>USE CODE</span>
              <b>{popup.couponCode}</b>
              <button type="button" onClick={copyCode}>Copy</button>
            </div>
          )}

          <div className="promo-popup-actions">
            <Link
              to={popup.ctaUrl || "/shop"}
              className="button button-orange"
              onClick={close}
            >
              {popup.ctaLabel || "Shop Now"} ↗
            </Link>
            <button type="button" className="text-link" onClick={close}>
              Maybe later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
