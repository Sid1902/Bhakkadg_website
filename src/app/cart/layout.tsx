import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { CART_ENABLED } from "@/lib/features";

// Hides the /cart page (404) while the cart feature is switched off.
export default function CartLayout({ children }: { children: ReactNode }) {
  if (!CART_ENABLED) notFound();
  return children;
}
