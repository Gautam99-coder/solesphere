import { useEffect, useState } from "react";
import BrandLogo from "./BrandLogo";

const heroImage = "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1600&q=90";

export default function LoadingScreen({ authReady, onComplete }) {
  const [ready, setReady] = useState({ font: false, image: false });
  const progress = Math.round(((authReady ? 1 : 0) + Number(ready.font) + Number(ready.image)) / 3 * 100);

  useEffect(() => {
    let alive = true;
    let imageTimer;
    const finish = key => { if (alive) setReady(value => ({ ...value, [key]: true })); };
    const fontTimer = window.setTimeout(() => finish("font"), 1800);
    if (document.fonts?.ready) document.fonts.ready.then(() => finish("font")); else finish("font");
    const image = new Image();
    image.onload = () => { window.clearTimeout(imageTimer); finish("image"); };
    image.onerror = () => { window.clearTimeout(imageTimer); finish("image"); };
    image.src = heroImage;
    imageTimer = window.setTimeout(() => finish("image"), 4500);
    return () => { alive = false; window.clearTimeout(fontTimer); window.clearTimeout(imageTimer); image.onload = null; image.onerror = null; };
  }, []);

  useEffect(() => {
    if (!authReady || !ready.font || !ready.image) return undefined;
    const timer = window.setTimeout(onComplete, 220);
    return () => window.clearTimeout(timer);
  }, [authReady, ready, onComplete]);

  return <div className="loading-screen" role="status" aria-live="polite">
    <div className="loading-split" />
    <div className="loading-orbit"><img src={heroImage} alt=""/><span /></div>
    <div className="loading-content"><BrandLogo inverted/><p>PREPARING YOUR SNEAKER EXPERIENCE...</p><div className="loading-progress"><span style={{ width: `${progress}%` }}/></div><div className="loading-foot"><span>STEP INTO YOUR OWN.</span><b>{String(progress).padStart(2, "0")}%</b></div></div>
  </div>;
}
