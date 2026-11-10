const mark = "/solesphere-mark.svg";

export default function BrandLogo({ inverted = false, compact = false }) {
  return <span className={`brand-lockup ${inverted ? "brand-lockup-inverted" : ""} ${compact ? "brand-lockup-compact" : ""}`}>
    <img src={mark} alt="" aria-hidden="true" />
    {!compact && <span className="brand-wordmark"><b>SOLESPHERE</b><small>PREMIUM FOOTWEAR</small></span>}
  </span>;
}
