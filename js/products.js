/* =====================================================================
   30THIRTY — STORE CONFIG + PRODUCTS
   ---------------------------------------------------------------------
   THIS IS THE ONLY FILE YOU NEED TO EDIT TO RUN THE SHOP.

   HOW TO ADD / CHANGE A PRODUCT:
   1. Copy one { ... } block below.
   2. Change the name, price, sizes, and image.
   3. Put the product photo in  assets/products/  and set "image" to
      "assets/products/your-file.jpg".
   4. Paste your Stripe Payment Link into "buyLink" (see STORE below).

   HOW SELLING WORKS (no backend needed):
   - Create a Stripe Payment Link for each product at
       https://dashboard.stripe.com/payment-links
   - Paste that URL into the product's "buyLink".
   - The "BUY" button and the cart checkout send the customer to Stripe,
     which handles payment, shipping address, and email receipt.
   - Until you add a real link, buttons show a friendly "coming soon".
   ===================================================================== */

const STORE = {
  brand: "30THIRTY",

  // ⭐ COMING SOON MODE ⭐
  //   true  = brand-launch page: shop shows "first drop coming soon" +
  //           email signup (use this until you have real product).
  //   false = full store: shows the PRODUCTS below with Add-to-bag + checkout.
  comingSoon: true,

  // Your contact email for order questions (shown in footer):
  email: "rjohn7148@gmail.com",
  // Instagram / socials — leave "" to hide:
  instagram: "https://instagram.com/",
  tiktok: "",
  currency: "$",

  // Email capture for the "Join the list" form.
  //   Recommended: make a free form at https://formspree.io , paste its
  //   endpoint here (looks like https://formspree.io/f/xxxxxxx).
  //   Leave "" and signups fall back to opening an email to you instead —
  //   so you never lose a signup even before Formspree is set up.
  signupEndpoint: "",

  // Optional: a single Stripe Payment Link that lets people pay ANY amount,
  // used as a fallback "Checkout" when a product has no direct link yet.
  // Leave "" to disable the fallback.
  fallbackCheckout: "",
};

const PRODUCTS = [
  {
    id: "tag-tee-blk",
    name: "TAG LOGO TEE",
    subtitle: "Heavyweight cotton • boxy fit",
    price: 38,
    image: "", // e.g. "assets/products/tag-tee.jpg"  (empty shows a graffiti placeholder)
    sizes: ["S", "M", "L", "XL", "2XL"],
    badge: "NEW DROP",
    buyLink: "", // paste Stripe Payment Link here
  },
  {
    id: "spray-hoodie",
    name: "SPRAY HOODIE",
    subtitle: "400gsm fleece • oversized",
    price: 74,
    image: "",
    sizes: ["S", "M", "L", "XL"],
    badge: "",
    buyLink: "",
  },
  {
    id: "skate-deck",
    name: "30THIRTY DECK",
    subtitle: "8.25\" maple • graffiti graphic",
    price: 55,
    image: "",
    sizes: ["ONE SIZE"],
    badge: "LIMITED",
    buyLink: "",
  },
  {
    id: "beanie-grf",
    name: "GRAFFITI BEANIE",
    subtitle: "Ribbed knit • embroidered tag",
    price: 28,
    image: "",
    sizes: ["ONE SIZE"],
    badge: "",
    buyLink: "",
  },
  {
    id: "cargo-30",
    name: "STREET CARGOS",
    subtitle: "Ripstop • adjustable cuff",
    price: 88,
    image: "",
    sizes: ["28", "30", "32", "34", "36"],
    badge: "",
    buyLink: "",
  },
  {
    id: "trucker-cap",
    name: "TAG TRUCKER",
    subtitle: "Structured 5-panel • snapback",
    price: 32,
    image: "",
    sizes: ["ONE SIZE"],
    badge: "",
    buyLink: "",
  },
];
