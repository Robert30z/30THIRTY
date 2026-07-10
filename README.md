# 30THIRTY — Streetwear Site

Skate / graffiti-inspired streetwear site. Landing page **+** working shop.
Static (no server needed) — deploys free on GitHub Pages, same as PitLane.

**Right now it's in COMING-SOON / brand-launch mode** (no products yet):
big brand page + "Drop 001 loading" + email capture to build your list.
When you have real product, flip one switch (below) and it becomes a store.

---

## 📁 What's here
```
30THIRTY/
├─ index.html          ← the page
├─ css/style.css       ← all styling (gold-on-black brand look)
├─ js/products.js      ← ⭐ EDIT THIS: products, prices, sizes, Stripe links
├─ js/app.js           ← cart + checkout logic (don't need to touch)
└─ assets/
   ├─ logo.png         ← ⬅ DROP YOUR CROWN LOGO HERE (name it logo.png)
   └─ products/        ← drop product photos here
```

## 0. When you're ready to SELL (flip the switch)
In `js/products.js`, change `comingSoon: true` → `comingSoon: false`.
That turns the "Drop 001 loading" teaser into the real shop grid with
Add-to-bag + checkout. Then fill in your products (step 2) and Stripe
links (step 3).

## 0b. Capture emails now (recommended)
The "Join the list" form works out of the box — with no setup it opens an
email to you so you never lose a signup. To collect them automatically:
make a free form at https://formspree.io and paste its endpoint into
`signupEndpoint` in `js/products.js`.

## 1. Add your logo
Save the gold crown logo as **`assets/logo.png`**.
Until you do, the site shows a text "30THIRTY" placeholder — no broken images.

## 2. Add products
Open **`js/products.js`** and edit the `PRODUCTS` list. Each product:
- `name`, `price`, `subtitle`, `sizes`
- `image` → put the photo in `assets/products/` and point to it
- `buyLink` → your **Stripe Payment Link** (see below)

## 3. Turn on real checkout (Stripe — no backend)
1. Go to https://dashboard.stripe.com/payment-links
2. Create a Payment Link for each product.
3. Paste each link into that product's `buyLink` in `js/products.js`.

Done — the cart's **Checkout** button sends customers to Stripe for
payment, shipping address, and email receipt.

> Already have **Shopify**? See "Shopify option" below — you can keep this
> exact design and use Shopify's checkout instead of Stripe.

## 4. Deploy (free)
Same as PitLane:
1. Create a GitHub repo (e.g. `30THIRTY`).
2. Upload these files.
3. Settings → Pages → deploy from `main` branch → `/root`.
4. Live at `https://<your-username>.github.io/30THIRTY/`.

---

## 🛍️ Shopify option
If you'd rather use your existing Shopify:
- **Keep this design, use Shopify checkout** → replace each `buyLink` with a
  Shopify **Buy Button** embed / product URL. Shopify handles payments,
  inventory, and shipping; you keep this custom look.
- **Full Shopify theme** → this design can be ported to a Shopify Liquid
  theme so everything lives natively in your store.

---

## 🎨 Brand
- Colors: **gold** `#d4af37` on **black** `#0a0a0a`, white wordmark.
- Fonts: Anton (display) + Space Grotesk (body).
- Vibe: skate + graffiti, heavyweight, limited drops. "Wear the crown."
