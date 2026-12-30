import { isRouteErrorResponse } from "react-router";

import { useTexts } from "~/lib/site";

import { Link } from "./Link";
import { PageHeading, PageShell } from "./PageShell";

/** The "not found" and "something went wrong" pages. */
export function ErrorMessage({ status = 404, stack }: { status?: number; stack?: string }) {
  const { errors } = useTexts();
  const [title, text] =
    status === 404
      ? [errors.notFoundTitle, errors.notFoundText]
      : [status === 429 ? errors.busyTitle : errors.title, errors.text];

  return (
    <PageShell>
      <PageHeading title={title} text={text} />
      <Link to="/" className="button-primary button-lg rounded-button">
        {errors.button}
      </Link>
      {stack ? (
        <pre className="border-border mt-6 w-full overflow-x-auto rounded border p-4 text-sm">
          <code>{stack}</code>
        </pre>
      ) : null}
    </PageShell>
  );
}

export const errorStatus = (error: unknown) => (isRouteErrorResponse(error) ? error.status : 500);
