import { entry, text } from "./fields";

/**
 * The site's small texts: buttons, labels and messages. A page's own titles
 * and paragraphs are in pages.ts. An empty field keeps the text below.
 */

const t = (label: string, help: string, en: string, ar: string, tokens?: Record<string, string>) =>
  text(label, help, { en, ar, tokens });

const COUNT = { count: "the number" };
const PRODUCT = { product: "the product's name" };
const TERM = { term: "what the visitor typed" };

const general = entry({
  type: "texts_general",
  handle: "texts",
  name: "Texts: General",
  description: "Small texts used on every page. An empty field keeps the built-in text.",
  empty: "default",
  sections: {
    nav: {
      label: "Navigation",
      fields: {
        home: t("Home", "First word of the path above a page's title.", "Home", "الرئيسية"),
        menu: t("Menu", "Title of the menu on phones.", "Menu", "القائمة"),
        shop: t("Shop", "Header link while the main menu is empty.", "Shop", "المتجر"),
        account: t(
          "Account",
          "The account link, and the account page's title.",
          "Account",
          "الحساب",
        ),
        search: t("Search", "The search link and the search page's title.", "Search", "البحث"),
        language: t("Language", "Read aloud for the language switcher.", "Language", "اللغة"),
        skip: t(
          "Skip to content",
          "First link for keyboard users.",
          "Skip to content",
          "انتقل إلى المحتوى",
        ),
        breadcrumb: t(
          "Path",
          "Read aloud for the path above the title.",
          "Breadcrumb",
          "مسار التنقل",
        ),
        main: t(
          "Main menu",
          "Read aloud for the header's links.",
          "Main navigation",
          "التنقل الرئيسي",
        ),
        topBar: t("Top bar", "Read aloud for the thin bar at the top.", "Announcement", "إعلان"),
      },
    },
    common: {
      label: "Buttons and messages",
      fields: {
        close: t("Close", "Closes a side panel.", "Close", "إغلاق"),
        dismiss: t("Dismiss", "Hides an error message.", "Dismiss", "إخفاء"),
        loading: t("Loading", "While more items load.", "Loading…", "جارٍ التحميل…"),
        loadMore: t("Load more", "Button under a list of products.", "Load more", "عرض المزيد"),
        keepShopping: t(
          "Continue shopping",
          "Button on an empty cart, wishlist or order list.",
          "Continue shopping",
          "متابعة التسوق",
        ),
        payments: t(
          "Payment methods",
          "Title above the card icons in the footer.",
          "Payment methods",
          "طرق الدفع",
        ),
        follow: t("Follow us", "Title above the social links.", "Follow us", "تابعنا"),
      },
    },
    errors: {
      label: "Error pages",
      fields: {
        notFoundTitle: t(
          "Page not found: title",
          "When an address doesn't exist.",
          "Page not found",
          "الصفحة غير موجودة",
        ),
        notFoundText: t(
          "Page not found: text",
          "Under the title.",
          "This page may have moved or no longer exists.",
          "ربما نُقلت هذه الصفحة أو لم تعد موجودة.",
        ),
        title: t("Problem: title", "When something fails.", "Something went wrong", "حدث خطأ ما"),
        text: t(
          "Problem: text",
          "Under the title.",
          "Please try again in a moment.",
          "يرجى المحاولة مرة أخرى بعد قليل.",
        ),
        busyTitle: t(
          "Too busy: title",
          "When too many people visit at once.",
          "Too many requests",
          "طلبات كثيرة جدًا",
        ),
        button: t("Button", "Goes to the home page.", "Back to home", "العودة إلى الرئيسية"),
      },
    },
    forms: {
      label: "Forms",
      fields: {
        email: t(
          "Email box",
          "Label of the newsletter's email box.",
          "Your email",
          "بريدك الإلكتروني",
        ),
        sending: t("Sending", "On the button while a form is sent.", "Sending…", "جارٍ الإرسال…"),
        required: t(
          "Empty box",
          "When a needed box is empty.",
          "Please fill in this field.",
          "يرجى تعبئة هذا الحقل.",
        ),
        invalidEmail: t(
          "Wrong email",
          "When the email isn't valid.",
          "Please enter a valid email address.",
          "يرجى إدخال بريد إلكتروني صحيح.",
        ),
        failed: t(
          "Not sent",
          "When a form can't be sent.",
          "We couldn't send this. Please try again.",
          "تعذر الإرسال. يرجى المحاولة مرة أخرى.",
        ),
        limited: t(
          "Too many tries",
          "After several sends in a row.",
          "Too many attempts. Please wait a few minutes.",
          "محاولات كثيرة. يرجى الانتظار بضع دقائق.",
        ),
      },
    },
  },
});

const product = entry({
  type: "texts_product",
  handle: "texts",
  name: "Texts: Products",
  description:
    "Small texts on product cards and product pages. An empty field keeps the built-in text.",
  empty: "default",
  sections: {
    card: {
      label: "Product card",
      fields: {
        soldOut: t(
          "Sold out label",
          "On the picture of a sold-out product.",
          "Sold out",
          "نفدت الكمية",
        ),
        sale: t("Sale label", "On the picture of a discounted product.", "Sale", "تخفيض"),
        price: t("Price", "Read aloud before the price.", "Price:", "السعر:"),
        salePrice: t(
          "Sale price",
          "Read aloud before a reduced price.",
          "Sale price:",
          "سعر التخفيض:",
        ),
        regularPrice: t(
          "Old price",
          "Read aloud before the crossed-out price.",
          "Regular price:",
          "السعر الأصلي:",
        ),
        oneProduct: t("Count: one", "On a collection with one product.", "1 product", "منتج واحد"),
        manyProducts: t(
          "Count: several",
          "On a collection.",
          "{count} products",
          "{count} منتجات",
          COUNT,
        ),
      },
    },
    product: {
      label: "Product page",
      fields: {
        add: t("Add to cart", "The main button.", "Add to cart", "أضف إلى السلة"),
        choose: t(
          "Choose options",
          "On the button until a size or colour is chosen.",
          "Select options",
          "اختر الخيارات",
        ),
        quantity: t("Quantity", "Above the quantity box.", "Quantity", "الكمية"),
        less: t("Less", "Read aloud for the minus button.", "Decrease quantity", "تقليل الكمية"),
        more: t("More", "Read aloud for the plus button.", "Increase quantity", "زيادة الكمية"),
        outOfStock: t("Out of stock", "Under the price.", "Out of stock", "غير متوفر"),
        lowStock: t(
          "Few left",
          "Under the price when 5 or fewer are left.",
          "Only {count} left in stock",
          "بقي {count} فقط",
          COUNT,
        ),
        save: t("Discount", "Read aloud for the discount.", "Save {percent}%", "وفر {percent}%", {
          percent: "the discount",
        }),
        description: t("Description", "Title of the first dropdown.", "Description", "الوصف"),
        details: t("Details", "Title of the Details dropdown.", "Details", "التفاصيل"),
        delivery: t(
          "Delivery",
          "Title of the Delivery dropdown.",
          "Delivery and returns",
          "التوصيل والإرجاع",
        ),
        information: t(
          "Information",
          "Read aloud before the dropdowns.",
          "Product details",
          "تفاصيل المنتج",
        ),
        related: t(
          "More products",
          "Title above the other products.",
          "You may also like",
          "قد يعجبك أيضًا",
        ),
        photo: t(
          "Photo number",
          "Read aloud for each photo.",
          "Photo {number} of {total}",
          "صورة {number} من {total}",
          { number: "the photo's number", total: "how many there are" },
        ),
        photos: t("Photos", "Read aloud for the photo dots.", "Product photos", "صور المنتج"),
      },
    },
    wishlist: {
      label: "Wishlist",
      fields: {
        title: t("Title", "The wishlist link and page title.", "Wishlist", "المفضلة"),
        add: t(
          "Add",
          "Read aloud for the empty heart.",
          "Add {product} to wishlist",
          "أضف {product} إلى المفضلة",
          PRODUCT,
        ),
        remove: t(
          "Remove",
          "Read aloud for the full heart.",
          "Remove {product} from wishlist",
          "أزل {product} من المفضلة",
          PRODUCT,
        ),
        empty: t(
          "Empty",
          "When nothing is saved.",
          "Your wishlist is empty.",
          "قائمة المفضلة فارغة.",
        ),
      },
    },
  },
});

const cart = entry({
  type: "texts_cart",
  handle: "texts",
  name: "Texts: Cart",
  description: "Small texts in the cart. An empty field keeps the built-in text.",
  empty: "default",
  sections: {
    cart: {
      label: "Cart",
      fields: {
        title: t("Title", "The cart link, side panel and page title.", "Cart", "السلة"),
        empty: t("Empty: title", "When the cart is empty.", "Your cart is empty.", "سلتك فارغة."),
        emptyText: t(
          "Empty: text",
          "Under it.",
          "You haven't added anything yet.",
          "لم تضف أي منتج بعد.",
        ),
        total: t("Total", "Before the total.", "Estimated total", "الإجمالي التقديري"),
        note: t(
          "Note",
          "Under the total.",
          "Taxes and shipping calculated at checkout",
          "تُحسب الضرائب والشحن عند الدفع",
        ),
        checkout: t("Checkout button", "Goes to Shopify's checkout.", "Checkout", "إتمام الشراء"),
        summary: t(
          "Summary",
          "Read aloud for the box with the total.",
          "Cart summary",
          "ملخص السلة",
        ),
        loading: t("Loading", "While the cart loads.", "Loading cart…", "جارٍ تحميل السلة…"),
        updating: t("Updating", "While the total changes.", "Updating…", "جارٍ التحديث…"),
        updated: t("Updated", "Read aloud after a change.", "Cart updated", "تم تحديث السلة"),
        oneItem: t(
          "Count: one",
          "Read aloud for the cart link.",
          "1 item in cart",
          "منتج واحد في السلة",
        ),
        manyItems: t(
          "Count: several",
          "Read aloud for the cart link.",
          "{count} items in cart",
          "{count} منتجات في السلة",
          COUNT,
        ),
        less: t(
          "Less",
          "Read aloud for the minus button.",
          "Decrease quantity of {product}",
          "تقليل كمية {product}",
          PRODUCT,
        ),
        more: t(
          "More",
          "Read aloud for the plus button.",
          "Increase quantity of {product}",
          "زيادة كمية {product}",
          PRODUCT,
        ),
        remove: t(
          "Remove",
          "Read aloud for the bin button.",
          "Remove {product}",
          "إزالة {product}",
          PRODUCT,
        ),
        product: t("Unnamed product", "If a product has no name.", "Product", "منتج"),
      },
    },
  },
});

const browse = entry({
  type: "texts_browse",
  handle: "texts",
  name: "Texts: Search and filters",
  description:
    "Small texts of search, sorting and filters. An empty field keeps the built-in text.",
  empty: "default",
  sections: {
    search: {
      label: "Search",
      fields: {
        label: t("Search box", "Inside the search box.", "Search products", "ابحث عن منتج"),
        clear: t(
          "Clear",
          "Read aloud for the cross in the search box.",
          "Clear search",
          "مسح البحث",
        ),
        searching: t("Searching", "While results load.", "Searching…", "جارٍ البحث…"),
        all: t(
          "All results",
          "Link under the suggestions.",
          "View all results for “{term}”",
          "عرض كل النتائج عن “{term}”",
          TERM,
        ),
        none: t(
          "No results",
          "When nothing is found.",
          "No results for “{term}”",
          "لا توجد نتائج عن “{term}”",
          TERM,
        ),
        tip: t(
          "No results: tip",
          "Under it.",
          "Check your spelling or try a more general word.",
          "تحقق من الكتابة أو جرّب كلمة أعم.",
        ),
        count: t(
          "Result count",
          "Above and under the results.",
          "{count} results for “{term}”",
          "{count} نتائج عن “{term}”",
          { ...COUNT, ...TERM },
        ),
        failed: t(
          "Unavailable",
          "When suggestions can't load.",
          "Suggestions are unavailable. Press Enter to search.",
          "الاقتراحات غير متاحة. اضغط Enter للبحث.",
        ),
        results: t("Results", "Read aloud before the results.", "Search results", "نتائج البحث"),
      },
    },
    filters: {
      label: "Filters",
      fields: {
        title: t("Filters", "The filters' button and title.", "Filters", "التصفية"),
        apply: t("Apply", "Button without JavaScript.", "Apply filters", "تطبيق"),
        clear: t("Clear all", "Removes every filter.", "Clear all", "مسح الكل"),
        active: t(
          "Active filters",
          "Read aloud before the chosen filters.",
          "Active filters",
          "عوامل التصفية المختارة",
        ),
        remove: t(
          "Remove a filter",
          "Read aloud for a chosen filter.",
          "Remove filter {filter}",
          "إزالة {filter}",
          { filter: "the filter's name" },
        ),
        selected: t(
          "Chosen count",
          "Read aloud after a filter's name.",
          "{count} selected",
          "{count} محدد",
          COUNT,
        ),
        min: t("Lowest price", "Inside the price box.", "Min", "من"),
        max: t("Highest price", "Inside the price box.", "Max", "إلى"),
        to: t("Between prices", "Between the two price boxes.", "to", "إلى"),
        from: t("Price from", "A chosen lowest price.", "From {price}", "من {price}", {
          price: "the price",
        }),
        upTo: t("Price up to", "A chosen highest price.", "Up to {price}", "حتى {price}", {
          price: "the price",
        }),
        inStock: t("In stock", "A chosen filter.", "In stock", "متوفر"),
        outOfStock: t("Out of stock", "A chosen filter.", "Out of stock", "غير متوفر"),
        products: t("Products", "Read aloud before the products.", "Products", "المنتجات"),
        none: t(
          "No products: title",
          "When no product matches.",
          "No products found",
          "لا توجد منتجات",
        ),
        noneTip: t(
          "No products: tip",
          "Under it.",
          "Try removing a filter.",
          "جرّب إزالة أحد عوامل التصفية.",
        ),
        noCollections: t(
          "No collections",
          "When the store has no collection.",
          "No collections yet",
          "لا توجد مجموعات بعد",
        ),
      },
    },
    sort: {
      label: "Sorting",
      fields: {
        label: t("Sort by", "Before the sorting list.", "Sort by", "ترتيب حسب"),
        featured: t("Featured", "Choice in the list.", "Featured", "المميزة"),
        relevance: t("Relevance", "Choice in the list.", "Relevance", "الأكثر صلة"),
        bestSelling: t("Best selling", "Choice in the list.", "Best selling", "الأكثر مبيعًا"),
        nameUp: t("Name A–Z", "Choice in the list.", "Name, A–Z", "الاسم، أ–ي"),
        nameDown: t("Name Z–A", "Choice in the list.", "Name, Z–A", "الاسم، ي–أ"),
        priceUp: t(
          "Cheapest first",
          "Choice in the list.",
          "Price, low to high",
          "السعر، من الأقل",
        ),
        priceDown: t(
          "Dearest first",
          "Choice in the list.",
          "Price, high to low",
          "السعر، من الأعلى",
        ),
        newest: t("Newest first", "Choice in the list.", "Newest first", "الأحدث أولًا"),
        oldest: t("Oldest first", "Choice in the list.", "Oldest first", "الأقدم أولًا"),
      },
    },
  },
});

const account = entry({
  type: "texts_account",
  handle: "texts",
  name: "Texts: Account and blog",
  description:
    "Small texts of the account page and the blog. An empty field keeps the built-in text.",
  empty: "default",
  sections: {
    account: {
      label: "Account",
      fields: {
        signIn: t("Sign in", "Title and button.", "Sign in", "تسجيل الدخول"),
        signInText: t(
          "Sign in: text",
          "Under the title.",
          "Sign in to see your orders.",
          "سجّل الدخول لعرض طلباتك.",
        ),
        signInFailed: t(
          "Sign in failed",
          "When signing in fails.",
          "We couldn't sign you in. Please try again.",
          "تعذر تسجيل الدخول. يرجى المحاولة مرة أخرى.",
        ),
        signOut: t("Sign out", "Button.", "Sign out", "تسجيل الخروج"),
        yours: t("Your account", "Title when the customer gave no name.", "Your account", "حسابك"),
        orders: t("Orders", "Title above the orders.", "Orders", "الطلبات"),
        noOrders: t(
          "No orders",
          "When there are none.",
          "You haven't placed any orders yet.",
          "لم تقم بأي طلب بعد.",
        ),
        order: t("Order", "Before an order's number.", "Order {number}", "طلب {number}", {
          number: "the order's number",
        }),
        newer: t("Newer orders", "Button.", "Newer orders", "طلبات أحدث"),
        older: t("Older orders", "Button.", "Older orders", "طلبات أقدم"),
        unavailable: t(
          "Unavailable",
          "When accounts can't be used.",
          "Accounts are not available right now.",
          "الحسابات غير متاحة حاليًا.",
        ),
      },
    },
    blog: {
      label: "Blog",
      fields: {
        read: t("Read more", "Under each article in the list.", "Read more", "اقرأ المزيد"),
        empty: t(
          "No articles",
          "When the blog is empty.",
          "No articles yet.",
          "لا توجد مقالات بعد.",
        ),
      },
    },
  },
});

/** Every entry of small texts. */
export const TEXTS = { general, product, cart, browse, account };
