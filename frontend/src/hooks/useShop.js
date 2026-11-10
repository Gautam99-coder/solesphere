import { useContext } from "react";
import ShopContext from "../context/shopContext";

export default function useShop() {
  return useContext(ShopContext);
}
