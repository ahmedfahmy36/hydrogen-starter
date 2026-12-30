import { digits } from "~/lib/links";
import { useSite } from "~/lib/site";

/** Email, phone, WhatsApp, address and hours from Site settings. */
export function ContactDetails() {
  const { contact } = useSite().settings;
  const links = [
    contact.email && { href: `mailto:${contact.email}`, label: contact.email },
    contact.phone && { href: `tel:+${digits(contact.phone)}`, label: contact.phone },
    contact.whatsapp && {
      href: `https://wa.me/${digits(contact.whatsapp)}`,
      label: `WhatsApp ${contact.whatsapp}`,
    },
  ].filter((link) => link !== "");
  if (links.length === 0 && !contact.address && !contact.hours) return null;

  return (
    <address className="text-on-surface-secondary grid content-start gap-3 not-italic">
      {links.map(({ href, label }) => (
        <a key={href} href={href} className="hover:text-on-surface">
          <bdi>{label}</bdi>
        </a>
      ))}
      {contact.address ? <p className="whitespace-pre-line">{contact.address}</p> : null}
      {contact.hours ? <p className="whitespace-pre-line">{contact.hours}</p> : null}
    </address>
  );
}
