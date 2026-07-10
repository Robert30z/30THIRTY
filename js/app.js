/* ============================================================
   30THIRTY — store logic (cart + Stripe Payment Links)
   No backend. State lives in localStorage.
   ============================================================ */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const money = (n) => STORE.currency + n.toFixed(0);
  let cart = JSON.parse(localStorage.getItem("t30_cart") || "[]");

  /* ---------- coming-soon mode ---------- */
  function renderComingSoon() {
    // hide cart button — nothing to buy yet
    $("#cartOpen").style.display = "none";
    // swap the shop heading
    const head = document.querySelector("#shop .sec-head");
    if (head) head.innerHTML = `
      <h2>The <span class="em">First Drop</span></h2>
      <p class="sub">Loading soon. Get on the list for early access before it's public.</p>`;
    $("#productGrid").innerHTML = `
      <div class="soon">
        <div class="soon-crown">👑</div>
        <h3>DROP 001 — LOADING</h3>
        <p>Heavyweight tees, hoodies &amp; more are in the works.
           Be first to cop when the crown drops.</p>
        <a href="#join" class="btn btn-primary">Notify me →</a>
      </div>`;
  }

  /* ---------- render products ---------- */
  function renderProducts() {
    const grid = $("#productGrid");
    grid.innerHTML = PRODUCTS.map((p) => {
      const img = p.image
        ? `<img src="${p.image}" alt="${p.name}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"><div class="ph" style="display:none">30·30</div>`
        : `<div class="ph">30·30</div>`;
      const badge = p.badge ? `<span class="badge">${p.badge}</span>` : "";
      const sizes = p.sizes
        .map((s, i) => `<button class="size-chip ${i === 0 ? "active" : ""}" data-size="${s}">${s}</button>`)
        .join("");
      return `
        <div class="card" data-id="${p.id}">
          <div class="thumb">${badge}${img}</div>
          <div class="card-body">
            <h3>${p.name}</h3>
            <div class="desc">${p.subtitle || ""}</div>
            <div class="price">${money(p.price)}</div>
            <div class="sizes">${sizes}</div>
            <button class="btn btn-primary add">Add to bag</button>
          </div>
        </div>`;
    }).join("");

    // size selection
    grid.querySelectorAll(".card").forEach((card) => {
      card.querySelectorAll(".size-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          card.querySelectorAll(".size-chip").forEach((c) => c.classList.remove("active"));
          chip.classList.add("active");
        });
      });
      $(".add", card).addEventListener("click", () => {
        const id = card.dataset.id;
        const size = $(".size-chip.active", card)?.dataset.size || "ONE SIZE";
        addToCart(id, size);
      });
    });
  }

  /* ---------- cart ops ---------- */
  function addToCart(id, size) {
    const p = PRODUCTS.find((x) => x.id === id);
    const key = id + "|" + size;
    const found = cart.find((c) => c.key === key);
    if (found) found.qty++;
    else cart.push({ key, id, size, qty: 1, name: p.name, price: p.price, image: p.image, buyLink: p.buyLink });
    save();
    toast(`${p.name} (${size}) added`);
    openCart();
  }
  function changeQty(key, delta) {
    const item = cart.find((c) => c.key === key);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter((c) => c.key !== key);
    save();
  }
  function removeItem(key) {
    cart = cart.filter((c) => c.key !== key);
    save();
  }
  function save() {
    localStorage.setItem("t30_cart", JSON.stringify(cart));
    renderCart();
    updateCount();
  }

  /* ---------- render cart ---------- */
  function renderCart() {
    const box = $("#cartItems");
    if (!cart.length) {
      box.innerHTML = `<div class="cart-empty">Your bag is empty.<br>Go claim the crown 👑</div>`;
    } else {
      box.innerHTML = cart.map((c) => {
        const thumb = c.image
          ? `<img class="ci-thumb" src="${c.image}" alt="${c.name}" onerror="this.outerHTML='<div class=\\'ci-thumb\\'>30</div>'">`
          : `<div class="ci-thumb">30</div>`;
        return `
          <div class="cart-row">
            ${thumb}
            <div class="ci-info">
              <h4>${c.name}</h4>
              <div class="ci-meta">Size ${c.size} · ${money(c.price)}</div>
              <div class="qty">
                <button data-act="dec" data-key="${c.key}">−</button>
                <span>${c.qty}</span>
                <button data-act="inc" data-key="${c.key}">+</button>
                <button class="remove" data-act="rm" data-key="${c.key}">Remove</button>
              </div>
            </div>
          </div>`;
      }).join("");
      box.querySelectorAll("button[data-act]").forEach((b) => {
        b.addEventListener("click", () => {
          const k = b.dataset.key;
          if (b.dataset.act === "inc") changeQty(k, 1);
          else if (b.dataset.act === "dec") changeQty(k, -1);
          else removeItem(k);
        });
      });
    }
    const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
    $("#cartTotal").textContent = money(total);
  }
  function updateCount() {
    const n = cart.reduce((s, c) => s + c.qty, 0);
    const el = $("#cartCount");
    el.textContent = n;
    el.style.display = n ? "flex" : "none";
  }

  /* ---------- checkout ----------
     No backend => we use Stripe Payment Links (one per product).
     - 1 item in bag with a link  -> send straight to that Payment Link.
     - Multiple items             -> open each item's link (customer pays
                                     per item), or use STORE.fallbackCheckout.
     Configure links in js/products.js.
  --------------------------------------------------------------- */
  function checkout() {
    if (!cart.length) return;
    const linked = cart.filter((c) => c.buyLink);
    const missing = cart.filter((c) => !c.buyLink);

    if (missing.length && !STORE.fallbackCheckout) {
      toast("Checkout links not set up yet");
      alert(
        "🛠  Store not fully live yet.\n\n" +
        "These items still need a Stripe Payment Link:\n  • " +
        missing.map((m) => m.name).join("\n  • ") +
        "\n\nAdd links in js/products.js (buyLink) to enable checkout.\n" +
        "Questions? " + STORE.email
      );
      return;
    }

    if (cart.length === 1 && linked.length === 1) {
      window.location.href = linked[0].buyLink;
      return;
    }
    // multiple items: open each linked item; fall back for the rest
    linked.forEach((c) => window.open(c.buyLink, "_blank"));
    if (missing.length && STORE.fallbackCheckout) {
      window.open(STORE.fallbackCheckout, "_blank");
    }
    toast("Opening secure checkout…");
  }

  /* ---------- drawer ---------- */
  const overlay = $("#overlay"), drawer = $("#drawer");
  function openCart() { overlay.classList.add("open"); drawer.classList.add("open"); }
  function closeCart() { overlay.classList.remove("open"); drawer.classList.remove("open"); }
  $("#cartOpen").addEventListener("click", openCart);
  $("#cartClose").addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);
  $("#checkoutBtn").addEventListener("click", checkout);

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  /* ---------- misc UI ---------- */
  $("#burger").addEventListener("click", () => $("#navLinks").classList.toggle("open"));
  $("#navLinks").querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => $("#navLinks").classList.remove("open"))
  );
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function setMsg(kind, text) {
    const m = $("#signupMsg");
    if (!m) return;
    m.className = "form-msg " + kind;   // kind = "ok" | "err"
    m.textContent = text;
  }
  $("#signup").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#signupEmail");
    const email = input.value.trim();
    // real client-side validation
    if (!email) {
      input.classList.add("invalid"); setMsg("err", "Drop your email so we can hit you when it lands.");
      input.focus(); return;
    }
    if (!EMAIL_RE.test(email)) {
      input.classList.add("invalid"); setMsg("err", "That email doesn't look right — check it and try again.");
      input.focus(); return;
    }
    input.classList.remove("invalid");
    if (STORE.signupEndpoint) {
      // send to Formspree (or any POST endpoint)
      fetch(STORE.signupEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email, list: "30THIRTY early access" }),
      }).catch(() => {});
      setMsg("ok", "You're on the list 👑 Watch your inbox — Drop 001 hits there first.");
      toast("You're on the list 🤝");
    } else {
      // fallback: no signups lost — opens an email to the brand owner
      window.location.href =
        `mailto:${STORE.email}?subject=${encodeURIComponent("Add me to the 30THIRTY list")}` +
        `&body=${encodeURIComponent("Add this email to the early-access list: " + email)}`;
      setMsg("ok", "Almost there — send that email to lock in your spot.");
      toast("Opening email to confirm…");
    }
    e.target.reset();
  });
  // clear the error state as soon as they start fixing it
  document.addEventListener("input", (e) => {
    if (e.target.id === "signupEmail") { e.target.classList.remove("invalid"); }
  });

  // socials + footer
  const soc = $("#socialLinks");
  const links = [];
  if (STORE.instagram) links.push(`<a href="${STORE.instagram}" target="_blank">Instagram</a>`);
  if (STORE.tiktok) links.push(`<a href="${STORE.tiktok}" target="_blank">TikTok</a>`);
  links.push(`<a href="mailto:${STORE.email}">Email</a>`);
  soc.innerHTML = links.join("");
  $("#year").textContent = new Date().getFullYear();

  /* ---------- init ---------- */
  if (STORE.comingSoon) {
    renderComingSoon();
  } else {
    renderProducts();
    renderCart();
    updateCount();
  }
})();
