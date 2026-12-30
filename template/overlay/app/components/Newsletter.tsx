import { useFetcher } from "react-router";

import { useSite } from "~/lib/site";
import type { action } from "~/routes/api.newsletter";

import { FormField, Honeypot } from "./FormField";
import { useLocalize } from "./Link";

/** The email sign-up in the footer. */
export function Newsletter() {
  const { settings, texts } = useSite();
  const localize = useLocalize();
  const fetcher = useFetcher<typeof action>();
  const { newsletter } = settings;
  const result = fetcher.data;
  if (!newsletter.show) return null;

  return (
    <section aria-labelledby="newsletter-heading">
      <h2 id="newsletter-heading" className="type-body-sm text-on-surface mb-2 font-medium">
        {newsletter.title}
      </h2>
      <p className="text-on-surface-secondary mb-4 whitespace-pre-line">{newsletter.text}</p>
      {result?.status === "sent" ? (
        <p role="status">{newsletter.success}</p>
      ) : (
        <fetcher.Form method="post" action={localize("/api/newsletter")} noValidate>
          <div className="grid gap-3">
            <FormField
              name="email"
              type="email"
              label={texts.forms.email}
              autoComplete="email"
              error={result?.status === "invalid" ? result.errors.email : undefined}
            />
            <Honeypot />
            <button
              type="submit"
              disabled={fetcher.state !== "idle"}
              className="button-primary button-lg rounded-button justify-self-start"
            >
              {fetcher.state === "idle" ? newsletter.button : texts.forms.sending}
            </button>
          </div>
          {result?.status === "failed" || result?.status === "limited" ? (
            <p role="alert" className="text-critical mt-2 text-sm">
              {texts.forms[result.status]}
            </p>
          ) : null}
        </fetcher.Form>
      )}
    </section>
  );
}
