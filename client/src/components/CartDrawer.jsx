import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { formatCurrency } from "../utils/formatters.js";

export const CartDrawer = () => {
  const {
    items,
    itemCount,
    subtotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { showToast } = useToast();

  useEffect(() => {
    if (!isCartOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeCart();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    clearCart();
    closeCart();
    showToast("Order request noted — demo checkout", "success");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      {/* Backdrop */}
      <div
        onClick={closeCart}
        className="fixed inset-0 bg-ink/45 backdrop-blur-[2px] transition-opacity"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-line bg-ivory shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-terracotta" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-ink">
              Your Bag ({itemCount})
            </h2>
          </div>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart drawer"
            className="rounded-full border border-line bg-sand/70 p-2 text-ink transition hover:border-ink/40"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sand text-teal">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-ink">
                Your bag is empty
              </h3>
              <p className="mt-2 max-w-xs text-sm text-muted">
                Browse our collector print editions, books, and fine art prints
                in the shop.
              </p>
              <Link
                to="/shop"
                onClick={closeCart}
                className="mt-6 inline-flex items-center rounded-full bg-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory transition hover:bg-terracotta"
              >
                Explore Shop
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item._id}
                  className="flex gap-4 rounded-2xl border border-line bg-white/80 p-3.5"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sand">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] font-medium text-muted">
                        No Image
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-sm font-semibold leading-snug text-ink">
                          {item.name}
                        </h3>
                        {item.edition && (
                          <p className="mt-0.5 text-[11px] text-muted">
                            {item.edition}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item._id)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded p-1 text-muted transition hover:text-terracotta"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-line bg-ivory">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item._id, item.quantity - 1)
                          }
                          aria-label={`Decrease quantity for ${item.name}`}
                          className="p-1.5 text-ink transition hover:text-terracotta"
                        >
                          <Minus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-semibold text-ink">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item._id, item.quantity + 1)
                          }
                          aria-label={`Increase quantity for ${item.name}`}
                          className="p-1.5 text-ink transition hover:text-terracotta"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-ink">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-line bg-sand/60 px-6 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-muted">Subtotal</span>
              <span className="font-display text-xl font-bold text-ink">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted">
              Shipping calculated at final dispatch.
            </p>

            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={clearCart}
                className="inline-flex items-center justify-center rounded-full border border-line bg-ivory px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-ink transition hover:border-terracotta hover:text-terracotta"
              >
                Clear Cart
              </button>
              <button
                type="button"
                onClick={handleCheckout}
                className="inline-flex flex-1 items-center justify-center rounded-full bg-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-ivory transition hover:bg-terracotta"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
