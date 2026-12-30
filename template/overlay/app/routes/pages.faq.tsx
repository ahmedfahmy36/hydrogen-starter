import { withStorefrontRateLimit } from "@shopify/hydrogen";

import { Disclosure } from "~/components/Disclosure";
import { JsonLd } from "~/components/JsonLd";
import { PageHeading, PageShell } from "~/components/PageShell";
import { loadPage } from "~/lib/content";
import { pageMeta } from "~/lib/seo";
import { storefrontClientContext } from "~/lib/storefront";

import type { Route } from "./+types/pages.faq";

export const loader = withStorefrontRateLimit(async ({ context }: Route.LoaderArgs) => ({
  page: await loadPage(context.get(storefrontClientContext), "faq"),
}));

export function meta({ loaderData, matches, location }: Route.MetaArgs) {
  const page = loaderData?.page;
  return pageMeta({
    matches,
    location,
    title: page?.top.title,
    description: page?.top.text,
    google: page?.google,
  });
}

export default function Faq({ loaderData }: Route.ComponentProps) {
  const { top, list } = loaderData.page;
  const questions = list.questions.filter(({ question, answer }) => question && answer);
  const topics = [...new Set(questions.map(({ topic }) => topic))];

  return (
    <PageShell narrow>
      <PageHeading title={top.title} text={top.text} />
      {topics.map((topic) => (
        <section key={topic} className="mb-10">
          {topic ? <h2 className="type-heading-md mb-2">{topic}</h2> : null}
          <div className="border-border border-t">
            {questions
              .filter((item) => item.topic === topic)
              .map(({ id, question, answer }) => (
                <Disclosure key={id} title={question}>
                  <p className="whitespace-pre-line">{answer}</p>
                </Disclosure>
              ))}
          </div>
        </section>
      ))}
      {questions.length > 0 ? (
        <JsonLd
          data={{
            "@type": "FAQPage",
            mainEntity: questions.map(({ question, answer }) => ({
              "@type": "Question",
              name: question,
              acceptedAnswer: { "@type": "Answer", text: answer },
            })),
          }}
        />
      ) : null}
    </PageShell>
  );
}
