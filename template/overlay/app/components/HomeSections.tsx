import type { PageContent } from "~/content";

import { CollectionCard, type CollectionCardData } from "./CollectionCard";
import { Link } from "./Link";
import { ProductCard, type ProductCardData } from "./ProductCard";

type Home = PageContent<"home">;

/** A row of products under a title. */
export function ProductRow({
  content,
  products,
  link,
}: {
  content: Home["products"];
  products: readonly ProductCardData[];
  link: string;
}) {
  if (!content.show || products.length === 0) return null;
  return (
    <section
      className="max-w-page px-margin mx-auto w-full py-12"
      aria-labelledby="products-heading"
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 id="products-heading" className="type-heading-xl">
          {content.title}
        </h2>
        {content.linkText ? (
          <Link
            to={link}
            className="min-h-touch-target text-on-surface inline-flex items-center text-sm underline-offset-4 hover:underline"
          >
            {content.linkText}
          </Link>
        ) : null}
      </div>
      <ul role="list" className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} context="collection" />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A title, a paragraph and a button beside a picture. */
export function StoryBlock({ content }: { content: Home["story"] }) {
  if (!content.show || !(content.title || content.text)) return null;
  return (
    <section
      className={`max-w-page px-margin mx-auto grid w-full gap-8 py-12 md:items-center ${content.image ? "md:grid-cols-2" : ""}`}
      aria-labelledby="home-story-heading"
    >
      <div>
        <h2 id="home-story-heading" className="type-heading-xl">
          {content.title}
        </h2>
        <p className="type-body text-on-surface-secondary mt-4 max-w-prose whitespace-pre-line">
          {content.text}
        </p>
        {content.buttonText && content.buttonLink ? (
          <Link to={content.buttonLink} className="button-primary button-lg rounded-button mt-6">
            {content.buttonText}
          </Link>
        ) : null}
      </div>
      {content.image ? (
        <img
          src={content.image.url}
          alt={content.image.altText ?? ""}
          className="rounded-card aspect-square w-full object-cover"
          loading="lazy"
        />
      ) : null}
    </section>
  );
}

/** Cards that lead to collections. */
export function CategoryGrid({
  content,
  collections,
}: {
  content: Home["categories"];
  collections: readonly CollectionCardData[];
}) {
  if (!content.show || collections.length === 0) return null;
  return (
    <section
      className="max-w-page px-margin mx-auto w-full py-12"
      aria-labelledby="category-heading"
    >
      <h2 id="category-heading" className="type-heading-xl mb-6">
        {content.title}
      </h2>
      <ul role="list" className="grid gap-4 md:grid-cols-3">
        {collections.map((collection) => (
          <li key={collection.handle}>
            <CollectionCard collection={collection} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A video the visitor starts. */
export function VideoBlock({ content }: { content: Home["video"] }) {
  if (!content.video) return null;
  return (
    <section className="max-w-page px-margin mx-auto w-full py-12" aria-label={content.title}>
      {content.title ? <h2 className="type-heading-xl mb-6">{content.title}</h2> : null}
      <video
        controls
        playsInline
        preload="none"
        poster={content.video.poster ?? undefined}
        className="rounded-card aspect-landscape w-full bg-black object-cover"
      >
        {content.video.sources.map(({ url, mimeType }) => (
          <source key={url} src={url} type={mimeType} />
        ))}
      </video>
    </section>
  );
}
