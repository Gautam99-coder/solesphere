import { useCallback, useEffect, useMemo, useState } from "react";
import ShopContext from "./shopContext";
import api from "../services/api";

export function ShopProvider({ children }) {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState({ items: [], totalItems: 0, subtotal: 0 });
  const [wishlist, setWishlist] = useState([]);
  const [toast, setToast] = useState("");
  const [authReady, setAuthReady] = useState(false);
  const notify = useCallback((message) => { setToast(message); window.setTimeout(() => setToast(""), 2600); }, []);
  const refreshCart = useCallback(async () => { if (!user) return; try { const { data } = await api.get("/cart"); setCart(data.cart); } catch (e) { if (e.response?.status === 401) { setUser(null); setCart({ items: [], totalItems: 0, subtotal: 0 }); setWishlist([]); } } }, [user]);
  const refreshWishlist = useCallback(async () => { if (!user) return; try { const { data } = await api.get("/wishlist"); setWishlist(data.products || []); } catch (e) { if (e.response?.status === 401) { setUser(null); setCart({ items: [], totalItems: 0, subtotal: 0 }); setWishlist([]); } } }, [user]);
  useEffect(() => { const startupTimer = window.setTimeout(() => setAuthReady(true), 3000); api.get("/auth/me").then(({ data }) => setUser(data.user)).catch(() => setUser(null)).finally(() => { window.clearTimeout(startupTimer); setAuthReady(true); }); return () => window.clearTimeout(startupTimer); }, []);
  useEffect(() => { const expire = () => { setUser(null); setCart({ items: [], totalItems: 0, subtotal: 0 }); setWishlist([]); notify("Your session expired. Please sign in again."); }; window.addEventListener("solesphere:session-expired", expire); return () => window.removeEventListener("solesphere:session-expired", expire); }, [notify]);
  useEffect(() => { if (user) { refreshCart(); refreshWishlist(); } }, [user, refreshCart, refreshWishlist]);
  const value = useMemo(() => ({ user, setUser, cart, setCart, wishlist, setWishlist, toast, notify, authReady, refreshCart, refreshWishlist }), [user, cart, wishlist, toast, notify, authReady, refreshCart, refreshWishlist]);
  return <ShopContext.Provider value={value}>{children}{toast && <div className="toast" role="status">{toast}</div>}</ShopContext.Provider>;
}
