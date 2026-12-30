import { image, itemType, longText, richText, text } from "./fields";

export const faqItem = itemType({
  type: "faq_question",
  name: "FAQ question",
  description: "One question and its answer, shown on the FAQ page.",
  titleField: "question",
  fields: {
    question: text("Question", "The question, as a customer would ask it."),
    answer: longText("Answer", "The answer (2–4 short sentences work best)."),
    topic: text(
      "Topic",
      "Questions with the same topic are grouped under it, e.g. Delivery. Empty: no group.",
    ),
  },
  examples: [
    {
      en: {
        question: "How long does delivery take?",
        answer: "Write your delivery times here.",
        topic: "Delivery",
      },
      ar: {
        question: "كم يستغرق التوصيل؟",
        answer: "اكتب مواعيد التوصيل هنا.",
        topic: "التوصيل",
      },
    },
    {
      en: {
        question: "Can I return an order?",
        answer: "Write your return conditions here.",
        topic: "Returns",
      },
      ar: {
        question: "هل يمكنني إرجاع الطلب؟",
        answer: "اكتب شروط الإرجاع هنا.",
        topic: "الإرجاع",
      },
    },
  ],
});

export const valueCard = itemType({
  type: "value_card",
  name: "Value card",
  description: "One small card on the About page: a title, a short text and a picture.",
  titleField: "title",
  fields: {
    title: text("Title", "One to three words, e.g. Quality."),
    text: longText("Text", "One or two sentences (about 20 words)."),
    image: image("Picture", "Square picture (600 × 600). Empty: no picture."),
  },
  examples: [
    {
      en: { title: "Quality", text: "Say what you never compromise on." },
      ar: { title: "الجودة", text: "اذكر ما لا تتنازلون عنه أبدًا." },
    },
    {
      en: { title: "Care", text: "Say how you look after your customers." },
      ar: { title: "العناية", text: "اذكر كيف تعتنون بعملائكم." },
    },
    {
      en: { title: "Honesty", text: "Say what customers can count on." },
      ar: { title: "الصدق", text: "اذكر ما يمكن للعملاء الاعتماد عليه." },
    },
  ],
});

/** Every list item type, for the setup script. */
export const ITEM_TYPES = [faqItem, valueCard];

/** Fields on each product (Products → a product → Metafields). */
export const PRODUCT_FIELDS = {
  subtitle: text(
    "Subtitle",
    "A short line under the product's name, e.g. its size or material. Empty: no line.",
  ),
  badge: text(
    "Badge",
    "A small label on the product's picture, e.g. New (1–2 words). Empty: no label.",
  ),
  details: richText(
    "Details",
    "The Details dropdown on the product page: materials, size, care. Empty: no dropdown.",
  ),
  delivery: richText(
    "Delivery and returns",
    "The Delivery dropdown on the product page. Empty: no dropdown.",
  ),
};
