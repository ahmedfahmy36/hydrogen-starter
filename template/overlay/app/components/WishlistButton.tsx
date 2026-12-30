import { fill } from "~/lib/content";
import { useTexts } from "~/lib/site";
import { useWishlist } from "~/lib/wishlist";

/** The heart that saves a product. */
export function WishlistButton({
  product,
  className = "",
}: {
  product: { id: string; title: string };
  className?: string;
}) {
  const { ids, toggle } = useWishlist();
  const { wishlist } = useTexts();
  const saved = ids.includes(product.id);

  return (
    <button
      type="button"
      onClick={() => toggle(product.id)}
      aria-pressed={saved}
      aria-label={fill(saved ? wishlist.remove : wishlist.add, { product: product.title })}
      className={`button-icon cursor-pointer ${className}`}
      data-testid="wishlist-button"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-4 5 5 0 0 1 9 4c-2 4.500-9 9-9 9Z" />
      </svg>
    </button>
  );
}
