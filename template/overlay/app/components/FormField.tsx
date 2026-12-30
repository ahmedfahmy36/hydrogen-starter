import { useId } from "react";

import { HONEYPOT, type FieldError } from "~/lib/forms";
import { useTexts } from "~/lib/site";

/** A labelled box with its error message. */
export function FormField({
  name,
  label,
  type = "text",
  autoComplete,
  error,
}: {
  name: string;
  label: string;
  type?: "text" | "email" | "textarea";
  autoComplete?: string;
  error?: FieldError;
}) {
  const id = useId();
  const { forms } = useTexts();
  const props = {
    id,
    name,
    autoComplete,
    required: true,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  };

  return (
    <div>
      <label htmlFor={id} className="text-on-surface mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {type === "textarea" ? (
        <textarea {...props} rows={6} maxLength={5000} />
      ) : (
        <input {...props} type={type} className="h-11" maxLength={200} />
      )}
      {error ? (
        <p id={`${id}-error`} className="text-critical mt-1.5 text-sm">
          {forms[error]}
        </p>
      ) : null}
    </div>
  );
}

/** A box people never see. Bots fill it in, and their message is dropped. */
export function Honeypot() {
  return (
    <div className="hidden" aria-hidden="true">
      <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" />
    </div>
  );
}
