import {
  collection,
  collections,
  image,
  items,
  link,
  longText,
  page,
  show,
  text,
  video,
} from "./fields";
import { faqItem, valueCard } from "./items";

export const home = page({
  type: "page_home",
  handle: "home",
  name: "Page: Home",
  path: "/",
  description: "Everything on the home page, from top to bottom.",
  sections: {
    hero: {
      label: "Hero",
      fields: {
        title: text("Title", "The big title at the top of the home page (3–8 words).", {
          en: "Your headline goes here",
          ar: "عنوانك الرئيسي هنا",
        }),
        text: longText("Text", "One or two sentences under the title (up to 25 words).", {
          en: "One sentence that says what you sell and who it is for.",
          ar: "جملة واحدة توضح ما تبيعه ولمن.",
        }),
        buttonText: text("Button text", "The button under the text. Empty: no button.", {
          en: "Shop now",
          ar: "تسوق الآن",
        }),
        buttonLink: link("Button link", "the button", "/collections/all"),
        image: image(
          "Picture",
          "The big picture behind the title, wide (2400 × 1200). Empty: the picture of your newest collection.",
        ),
        phoneImage: image(
          "Picture on phones",
          "A tall version for phones (1080 × 1350). Empty: the wide picture, cropped.",
        ),
      },
    },
    products: {
      label: "Products",
      fields: {
        show: show("the row of products"),
        title: text("Title", "The title above the products.", {
          en: "New arrivals",
          ar: "وصل حديثًا",
        }),
        collection: collection(
          "Collection",
          "The products to show: the first 8 of this collection. Empty: your 8 newest products.",
        ),
        linkText: text("Link text", "The small link beside the title. Empty: no link.", {
          en: "View all",
          ar: "عرض الكل",
        }),
      },
    },
    story: {
      label: "Story",
      fields: {
        show: show("the story section"),
        title: text("Title", "The title beside the picture (3–8 words).", {
          en: "Tell your story",
          ar: "احكِ قصتك",
        }),
        text: longText("Text", "The paragraph under the title (30–60 words).", {
          en: "A short paragraph about who you are and what makes your products different.",
          ar: "فقرة قصيرة عن علامتك وما يميز منتجاتك.",
        }),
        buttonText: text("Button text", "The button under the paragraph. Empty: no button.", {
          en: "About us",
          ar: "من نحن",
        }),
        buttonLink: link("Button link", "the button", "/pages/about"),
        image: image("Picture", "The picture beside the text (1200 × 1200). Empty: text only."),
      },
    },
    categories: {
      label: "Categories",
      fields: {
        show: show("the collections"),
        title: text("Title", "The title above the collections.", {
          en: "Shop by category",
          ar: "تسوق حسب الفئة",
        }),
        collections: collections(
          "Collections",
          "The collections to show, in order (3 or 6 look best). Empty: your first 3 collections.",
        ),
      },
    },
    video: {
      label: "Video",
      fields: {
        title: text("Title", "The title above the video. Empty: no title."),
        video: video("Video", "A wide video (MP4, under 20 MB). Empty: no video section."),
      },
    },
  },
});

export const about = page({
  type: "page_about",
  handle: "about",
  name: "Page: About us",
  path: "/pages/about",
  description: "Everything on the About us page, from top to bottom.",
  sections: {
    hero: {
      label: "Top",
      fields: {
        title: text("Title", "The page's title.", { en: "About us", ar: "من نحن" }),
        text: longText("Text", "The sentence under the title (up to 30 words).", {
          en: "One sentence that introduces your brand.",
          ar: "جملة واحدة تعرّف بعلامتك.",
        }),
        image: image("Picture", "The wide picture under the title (2400 × 1200). Empty: none."),
      },
    },
    story: {
      label: "Story",
      fields: {
        show: show("the story"),
        title: text("Title", "The title of the story.", { en: "Our story", ar: "قصتنا" }),
        text: longText("Text", "The story. Leave an empty line between paragraphs.", {
          en: "How it started, what you believe in and where you are going.",
          ar: "كيف بدأتم، وبماذا تؤمنون، وإلى أين تتجهون.",
        }),
        image: image("Picture", "The picture beside the story (1200 × 1200). Empty: text only."),
      },
    },
    values: {
      label: "Values",
      fields: {
        show: show("the cards"),
        title: text("Title", "The title above the cards.", { en: "Our values", ar: "قيمنا" }),
        cards: items("Cards", "The cards, in order (3 or 4 look best).", valueCard),
      },
    },
  },
});

export const contact = page({
  type: "page_contact",
  handle: "contact",
  name: "Page: Contact",
  path: "/pages/contact",
  description: "The Contact page's texts. Your phone, email and address are in Site settings.",
  sections: {
    top: {
      label: "Top",
      fields: {
        title: text("Title", "The page's title.", { en: "Contact us", ar: "تواصل معنا" }),
        text: longText("Text", "The sentence under the title.", {
          en: "Questions about an order or a product? Write to us.",
          ar: "لديك سؤال عن طلب أو منتج؟ راسلنا.",
        }),
      },
    },
    form: {
      label: "Form",
      fields: {
        name: text("Name label", "Above the name box.", { en: "Name", ar: "الاسم" }),
        email: text("Email label", "Above the email box.", {
          en: "Email",
          ar: "البريد الإلكتروني",
        }),
        message: text("Message label", "Above the message box.", { en: "Message", ar: "الرسالة" }),
        button: text("Button text", "The button that sends the message.", {
          en: "Send message",
          ar: "إرسال الرسالة",
        }),
        success: longText("Thank-you message", "Shown after the message is sent.", {
          en: "Thank you. We received your message and will reply soon.",
          ar: "شكرًا لك. وصلتنا رسالتك وسنرد قريبًا.",
        }),
      },
    },
  },
});

export const faq = page({
  type: "page_faq",
  handle: "faq",
  name: "Page: FAQ",
  path: "/pages/faq",
  description: "The questions and answers page.",
  sections: {
    top: {
      label: "Top",
      fields: {
        title: text("Title", "The page's title.", {
          en: "Frequently asked questions",
          ar: "الأسئلة الشائعة",
        }),
        text: longText("Text", "The sentence under the title. Empty: none."),
      },
    },
    list: {
      label: "Questions",
      fields: {
        questions: items(
          "Questions",
          "The questions, in order. Choose Add to write a new one.",
          faqItem,
        ),
      },
    },
  },
});

export const shop = page({
  type: "page_shop",
  handle: "shop",
  name: "Page: All products",
  path: "/collections/all",
  description: "The texts of the page that lists every product.",
  sections: {
    top: {
      label: "Top",
      fields: {
        title: text("Title", "The page's title.", { en: "All products", ar: "جميع المنتجات" }),
        text: longText("Text", "The sentence under the title. Empty: none."),
      },
    },
  },
});

export const collectionList = page({
  type: "page_collections",
  handle: "collections",
  name: "Page: Collections",
  path: "/collections",
  description: "The texts of the page that lists every collection.",
  sections: {
    top: {
      label: "Top",
      fields: {
        title: text("Title", "The page's title.", { en: "Collections", ar: "المجموعات" }),
        text: longText("Text", "The sentence under the title. Empty: none."),
      },
    },
  },
});

/** Every page with its own entry in Shopify. */
export const PAGES = { home, about, contact, faq, shop, collectionList };
