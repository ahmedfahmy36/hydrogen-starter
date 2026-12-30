import { entry, image, link, longText, show, text } from "./fields";

export const settings = entry({
  type: "site_settings",
  handle: "settings",
  name: "Site settings",
  description: "What appears on every page: logo, top bar, contact details, social links, footer.",
  empty: "hidden",
  sections: {
    brand: {
      label: "Brand",
      fields: {
        name: text(
          "Name",
          "The brand's name in the browser tab, Google and the footer. Empty: the store's name.",
        ),
        logo: image(
          "Logo",
          "The logo in the header (SVG or PNG, see-through background). Empty: the logo in Settings → Brand, or the name.",
        ),
        icon: image("Browser icon", "The small icon in the browser tab (square, 192 × 192)."),
        shareImage: image(
          "Share picture",
          "Shown when a page without its own is shared on WhatsApp, Facebook… (1200 × 630).",
        ),
      },
    },
    topBar: {
      label: "Top bar",
      fields: {
        text: text(
          "Text",
          "The thin bar above the header, e.g. Free delivery over 200. Empty: no bar.",
        ),
        link: link("Link", "a click on the bar"),
      },
    },
    contact: {
      label: "Contact",
      fields: {
        email: text("Email", "Shown on the Contact page and in the footer. Empty: not shown."),
        phone: text("Phone", "With the country code, e.g. +971 4 123 4567. Empty: not shown."),
        whatsapp: text(
          "WhatsApp number",
          "With the country code, e.g. +971 50 123 4567. Empty: not shown.",
        ),
        address: longText("Address", "Shown on the Contact page. Empty: not shown."),
        hours: longText("Opening hours", "One line per day or range. Empty: not shown."),
      },
    },
    social: {
      label: "Social",
      fields: {
        instagram: text("Instagram", "The full address of your profile. Empty: no link."),
        facebook: text("Facebook", "The full address of your page. Empty: no link."),
        tiktok: text("TikTok", "The full address of your profile. Empty: no link."),
        x: text("X", "The full address of your profile. Empty: no link."),
        youtube: text("YouTube", "The full address of your channel. Empty: no link."),
      },
    },
    newsletter: {
      label: "Newsletter",
      fields: {
        show: show("the email sign-up in the footer"),
        title: text("Title", "The title above the email box in the footer.", {
          en: "Stay in touch",
          ar: "ابقَ على تواصل",
        }),
        text: longText("Text", "The sentence under the title.", {
          en: "News and offers by email. Unsubscribe at any time.",
          ar: "الأخبار والعروض عبر البريد الإلكتروني. يمكنك إلغاء الاشتراك في أي وقت.",
        }),
        button: text("Button text", "The button beside the email box.", {
          en: "Subscribe",
          ar: "اشترك",
        }),
        success: text("Thank-you message", "Shown after someone subscribes.", {
          en: "Thank you for subscribing.",
          ar: "شكرًا لاشتراكك.",
        }),
      },
    },
    footer: {
      label: "Footer",
      fields: {
        text: longText("Text", "One or two sentences about the brand in the footer. Empty: none."),
        menuTitle: text("Menu title", "The title above the footer's links.", {
          en: "Information",
          ar: "معلومات",
        }),
        policiesTitle: text("Policies title", "The title above the links to your store policies.", {
          en: "Policies",
          ar: "السياسات",
        }),
        copyright: text("Copyright", "The last line of the site.", {
          en: "© {year} {brand}. All rights reserved.",
          ar: "© {year} {brand}. جميع الحقوق محفوظة.",
          tokens: { year: "this year", brand: "the brand's name" },
        }),
      },
    },
  },
});
