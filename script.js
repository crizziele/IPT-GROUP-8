// Set this to your backend URL if the API is hosted elsewhere.
// Example: const API_BASE = "https://your-backend.example.com";
const API_BASE = "";

const authScreen = document.getElementById("authScreen");
const dashboard = document.getElementById("dashboard");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const viewContent = document.getElementById("viewContent");

let currentUser = { name: "Store Admin", email: "" };
let suppliers = [
  { name: "Metro Fashion Wholesale", contact: "0917 555 0101", category: "Apparel" },
  { name: "Fabric House Manila", contact: "0918 222 0145", category: "Fabrics" }
];
let paymentPollTimer = null;

const descriptions = {
  Overview: "Your store’s key numbers and latest activity.",
  Inventory: "Review clothing items, sizes, colors, and stock levels.",
  Sales: "See sales summaries and your store’s performance.",
  Orders: "Review recent customer orders and fulfillment status.",
  Customers: "View customer activity and loyalty information.",
  Suppliers: "Add and review your clothing and fabric suppliers.",
  "GCash Payments": "Create a GCash QR payment request and monitor provider-confirmed status.",
  "AI Size Guide": "Get a general size suggestion from body measurements.",
  Reports: "Review sample summaries for sales, products, and store operations."
};

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[character]));
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.add("hidden"), 3200);
}

function showAuthForm(name) {
  const registering = name === "register";
  loginForm.classList.toggle("hidden", registering);
  registerForm.classList.toggle("hidden", !registering);
}

function openDashboard(name, email) {
  currentUser = { name: name || "Store Admin", email: email || "" };
  document.getElementById("userName").textContent = currentUser.name;
  document.getElementById("userAvatar").textContent =
    currentUser.name.trim().charAt(0).toUpperCase() || "A";

  authScreen.classList.add("hidden");
  dashboard.classList.remove("hidden");
  document.getElementById("todayDate").textContent =
    new Intl.DateTimeFormat("en", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric"
    }).format(new Date());

  showView("Overview");
}

document.querySelectorAll("[data-auth]").forEach(button => {
  button.addEventListener("click", () => {
    document.getElementById("loginMessage").textContent = "";
    document.getElementById("registerMessage").textContent = "";
    showAuthForm(button.dataset.auth);
  });
});

loginForm.addEventListener("submit", event => {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  if (!email || !password) {
    document.getElementById("loginMessage").textContent =
      "Enter your email and password.";
    return;
  }

  const name = email.split("@")[0]
    .replace(/[._-]/g, " ")
    .replace(/\b\w/g, letter => letter.toUpperCase());

  openDashboard(name || "Store Admin", email);
});

registerForm.addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("registerName").value.trim();
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value;

  if (password.length < 6) {
    document.getElementById("registerMessage").textContent =
      "Password must be at least 6 characters.";
    return;
  }

  registerForm.reset();
  openDashboard(name, email);
  showToast("Demo account created. No account data was sent to a server.");
});

document.getElementById("signOutButton").addEventListener("click", () => {
  if (paymentPollTimer) clearInterval(paymentPollTimer);
  paymentPollTimer = null;
  dashboard.classList.add("hidden");
  authScreen.classList.remove("hidden");
  loginForm.reset();
  registerForm.reset();
  showAuthForm("login");
});

function viewIntro(title) {
  return `
    <section class="view-intro">
      <h2>${escapeHTML(title)}</h2>
      <p>${escapeHTML(descriptions[title] || "")}</p>
    </section>
  `;
}

const viewTemplates = {
  Overview: user => `
    <section class="welcome">
      <h2>Good day, ${escapeHTML(user.name.split(" ")[0])} 👋</h2>
      <p>Here’s what’s happening with your clothing store today.</p>
    </section>
    <section class="metrics">
      <article class="metric"><div class="metric-label">Total Sales</div><div class="metric-value">₱128,400</div><div class="metric-foot">↑ 8.2% this month</div></article>
      <article class="metric"><div class="metric-label">Orders</div><div class="metric-value">186</div><div class="metric-foot">12 new today</div></article>
      <article class="metric"><div class="metric-label">Products in Stock</div><div class="metric-value">1,248</div><div class="metric-foot neutral">Across 86 styles</div></article>
      <article class="metric"><div class="metric-label">Active Customers</div><div class="metric-value">924</div><div class="metric-foot">↑ 24 this month</div></article>
    </section>
    <div class="content-grid">
      <section class="panel">
        <div class="panel-heading">
          <h3>Recent Orders</h3>
          <button class="text-button" type="button" data-view="Orders">View all →</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Item</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td>#TC-2048</td><td>Olivia Martin</td><td>Linen Shirt</td><td>₱3,800</td><td><span class="status">Delivered</span></td></tr>
              <tr><td>#TC-2047</td><td>Noah Williams</td><td>Relaxed Denim</td><td>₱5,100</td><td><span class="status pending">Processing</span></td></tr>
              <tr><td>#TC-2046</td><td>Emma Davis</td><td>Classic Blazer</td><td>₱8,000</td><td><span class="status">Shipped</span></td></tr>
            </tbody>
          </table>
        </div>
      </section>
      <section class="panel">
        <div class="panel-heading">
          <h3>Low Stock Alerts</h3>
          <button class="text-button" type="button" data-view="Inventory">Inventory →</button>
        </div>
        <div class="stock-list">
          <div><div class="stock-item"><strong>Everyday Cotton Tee</strong><span>8 left</span></div><div class="bar"><i style="width:18%"></i></div></div>
          <div><div class="stock-item"><strong>Ribbed Knit Cardigan</strong><span>12 left</span></div><div class="bar"><i style="width:28%"></i></div></div>
          <div><div class="stock-item"><strong>Wide-Leg Trousers</strong><span>15 left</span></div><div class="bar"><i style="width:36%"></i></div></div>
        </div>
      </section>
    </div>
    <section class="panel" style="margin-top:15px">
      <div class="panel-heading"><h3>Store tools</h3></div>
      <div class="form-actions">
        <button class="button primary" type="button" data-view="Suppliers">Manage Suppliers</button>
        <button class="button secondary" type="button" data-view="GCash Payments">Create GCash QR</button>
        <button class="button secondary" type="button" data-view="AI Size Guide">Try AI Size Guide</button>
      </div>
    </section>
  `,

  Inventory: () => `
    ${viewIntro("Inventory")}
    <section class="panel">
      <div class="panel-heading"><h3>Clothing stock</h3></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Product</th><th>Category</th><th>Size range</th><th>Stock</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td>Everyday Cotton Tee</td><td>Tops</td><td>XS–XL</td><td>8</td><td><span class="status pending">Low stock</span></td></tr>
          <tr><td>Ribbed Knit Cardigan</td><td>Knitwear</td><td>S–XL</td><td>12</td><td><span class="status pending">Low stock</span></td></tr>
          <tr><td>Relaxed Denim</td><td>Bottoms</td><td>26–34</td><td>42</td><td><span class="status">In stock</span></td></tr>
        </tbody>
      </table></div>
      <p class="helper-text">Sample inventory data for this prototype.</p>
    </section>
  `,

  Sales: () => `
    ${viewIntro("Sales")}
    <section class="metrics">
      <article class="metric"><div class="metric-label">Today’s Sales</div><div class="metric-value">₱18,250</div><div class="metric-foot">Sample figure</div></article>
      <article class="metric"><div class="metric-label">This Month</div><div class="metric-value">₱128,400</div><div class="metric-foot">↑ 8.2%</div></article>
      <article class="metric"><div class="metric-label">Average Order</div><div class="metric-value">₱2,940</div><div class="metric-foot neutral">Sample figure</div></article>
      <article class="metric"><div class="metric-label">Top Category</div><div class="metric-value">Tops</div><div class="metric-foot neutral">Sample data</div></article>
    </section>
  `,

  Orders: () => `
    ${viewIntro("Orders")}
    <section class="panel"><div class="panel-heading"><h3>Order management</h3></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Order</th><th>Customer</th><th>Item</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>
          <tr><td>#TC-2048</td><td>Olivia Martin</td><td>Linen Shirt</td><td>₱3,800</td><td><span class="status">Delivered</span></td></tr>
          <tr><td>#TC-2047</td><td>Noah Williams</td><td>Relaxed Denim</td><td>₱5,100</td><td><span class="status pending">Processing</span></td></tr>
        </tbody>
      </table></div>
    </section>
  `,

  Customers: () => `
    ${viewIntro("Customers")}
    <section class="panel"><div class="panel-heading"><h3>Customer activity</h3></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Customer</th><th>Email</th><th>Orders</th><th>Customer type</th></tr></thead>
        <tbody>
          <tr><td>Olivia Martin</td><td>olivia@example.com</td><td>8</td><td>Returning</td></tr>
          <tr><td>Noah Williams</td><td>noah@example.com</td><td>3</td><td>Returning</td></tr>
          <tr><td>Emma Davis</td><td>emma@example.com</td><td>1</td><td>New</td></tr>
        </tbody>
      </table></div>
    </section>
  `,

  Suppliers: () => `
    ${viewIntro("Supplier Management System")}
    <div class="content-grid">
      <section class="panel"><div class="panel-heading"><h3>Add a supplier</h3></div>
        <form id="supplierForm">
          <label for="supplierName">Supplier / company name</label>
          <input id="supplierName" required placeholder="Example: Manila Apparel Supply" />
          <label for="supplierContact">Contact number or email</label>
          <input id="supplierContact" required placeholder="Contact details" />
          <label for="supplierCategory">Supply category</label>
          <select id="supplierCategory" required>
            <option value="">Choose a category</option>
            <option>Apparel</option><option>Fabrics</option><option>Accessories</option><option>Packaging</option><option>Other</option>
          </select>
          <div class="form-actions"><button class="button primary" type="submit">Add Supplier</button></div>
        </form>
      </section>
      <section class="panel"><div class="panel-heading"><h3>Supplier directory</h3></div><div id="supplierList"></div></section>
    </div>
  `,

  "GCash Payments": () => `
    ${viewIntro("GCash API Gateway")}
    <div class="content-grid">
      <section class="panel"><div class="panel-heading"><h3>Request a GCash QR payment</h3></div>
        <form id="gcashForm">
          <label for="paymentOrder">Order reference</label>
          <input id="paymentOrder" required placeholder="Example: TC-2050" />
          <label for="paymentAmount">Amount (PHP)</label>
          <input id="paymentAmount" type="number" min="1" step="0.01" required placeholder="0.00" />
          <div class="form-actions"><button class="button primary" type="submit">Generate GCash QR</button></div>
        </form>
        <div id="paymentResult" aria-live="polite"></div>
      </section>
      <section class="panel"><div class="panel-heading"><h3>Before using live payments</h3></div>
        <p class="helper-text">
          Connect a supported payment provider on your server. The server must create the
          payment request, return its QR image, and verify provider notifications.
          Never put API keys or secrets in this JavaScript file.
        </p>
      </section>
    </div>
  `,

  "AI Size Guide": () => `
    ${viewIntro("AI Body Shape & Size Recommendation")}
    <div class="content-grid">
      <section class="panel"><div class="panel-heading"><h3>Get a general size suggestion</h3></div>
        <form id="sizeForm">
          <label for="bodyShape">Body shape (optional)</label>
          <select id="bodyShape">
            <option value="">Prefer not to specify</option>
            <option>Hourglass</option><option>Pear</option><option>Apple</option>
            <option>Rectangle</option><option>Inverted triangle</option>
          </select>
          <div class="form-grid">
            <div><label for="bustCm">Bust / chest (cm)</label><input id="bustCm," type="number" min="40" max="180" required /></div>
            <div><label for="waistCm">Waist (cm)</label><input id="waistCm" type="number" min="40" max="180" required /></div>
            <div class="wide"><label for="hipCm">Hips (cm)</label><input id="hipCm" type="number" min="40" max="180" required /></div>
          </div>
          <div class="form-actions"><button class="button primary" type="submit">Recommend My Size</button></div>
        </form>
        <div id="sizeResult" aria-live="polite"></div>
      </section>
      <section class="panel"><div class="panel-heading"><h3>About this recommendation</h3></div>
        <p class="helper-text">
          This prototype uses a simple sample measurement chart; it is not an AI model and
          does not guarantee fit. Sizing varies between brands and garment styles.
        </p>
        <button class="button secondary" type="button" id="sizeChartButton">View sample size chart</button>
        <div id="sizeChart" class="result-box hidden">
          <strong>Sample chart</strong>
          XS: under 82 cm · S: 82–89 cm · M: 90–97 cm · L: 98–105 cm · XL: 106 cm and above
        </div>
      </section>
    </div>
  `,

  Reports: () => `
    ${viewIntro("Reports")}
    <section class="metrics">
      <article class="metric"><div class="metric-label">Sales Report</div><div class="metric-value">Monthly</div><div class="metric-foot neutral">Sample data</div></article>
      <article class="metric"><div class="metric-label">Inventory Report</div><div class="metric-value">1,248</div><div class="metric-foot neutral">Sample units</div></article>
      <article class="metric"><div class="metric-label">Order Report</div><div class="metric-value">186</div><div class="metric-foot neutral">Sample orders</div></article>
      <article class="metric"><div class="metric-label">Suppliers</div><div class="metric-value">${suppliers.length}</div><div class="metric-foot neutral">In this session</div></article>
    </section>
  `
};

function showView(view) {
  document.getElementById("pageTitle").textContent = view;
  document.querySelectorAll(".nav-link").forEach(button => {
    button.classList.toggle("active", button.dataset.view === view);
  });

  viewContent.innerHTML = (viewTemplates[view] || viewTemplates.Overview)(currentUser);

  if (view === "Suppliers") renderSupplierList();
}

function renderSupplierList() {
  const list = document.getElementById("supplierList");
  if (!list) return;

  if (!suppliers.length) {
    list.innerHTML = '<div class="empty-state">No suppliers added yet.</div>';
    return;
  }

  list.innerHTML = `
    <div class="table-wrap"><table>
      <thead><tr><th>Supplier</th><th>Contact</th><th>Category</th></tr></thead>
      <tbody>${suppliers.map(supplier => `
        <tr>
          <td>${escapeHTML(supplier.name)}</td>
          <td>${escapeHTML(supplier.contact)}</td>
          <td>${escapeHTML(supplier.category)}</td>
        </tr>`).join("")}
      </tbody>
    </table></div>`;
}

document.addEventListener("click", event => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) {
    event.preventDefault();
    showView(viewButton.dataset.view);
  }

  if (event.target.closest("#sizeChartButton")) {
    document.getElementById("sizeChart").classList.toggle("hidden");
  }
});

document.addEventListener("submit", async event => {
  if (event.target.id === "supplierForm") {
    event.preventDefault();
    suppliers.unshift({
      name: document.getElementById("supplierName").value.trim(),
      contact: document.getElementById("supplierContact").value.trim(),
      category: document.getElementById("supplierCategory").value
    });
    event.target.reset();
    renderSupplierList();
    showToast("Supplier added for this demo session.");
    return;
  }

  if (event.target.id === "sizeForm") {
    event.preventDefault();

    const measurements = [
      Number(document.getElementById("bustCm").value),
      Number(document.getElementById("waistCm").value),
      Number(document.getElementById("hipCm").value)
    ];

    if (measurements.some(value => value < 40 || value > 180)) {
      showToast("Enter measurements between 40 and 180 cm.");
      return;
    }

    const largest = Math.max(...measurements);
    const size = largest < 82 ? "XS"
      : largest < 90 ? "S"
      : largest < 98 ? "M"
      : largest < 106 ? "L" : "XL";

    document.getElementById("sizeResult").innerHTML = `
      <div class="result-box">
        <strong>Suggested starting size: ${size}</strong>
        Based on the largest measurement (${largest} cm). Check the product's own size chart before ordering.
      </div>`;
    return;
  }

  if (event.target.id === "gcashForm") {
    event.preventDefault();
    await createGcashPayment(event.target);
  }
});

async function createGcashPayment(form) {
  const result = document.getElementById("paymentResult");
  const button = form.querySelector('button[type="submit"]');
  const orderReference = document.getElementById("paymentOrder").value.trim();
  const amount = Number(document.getElementById("paymentAmount").value);

  button.disabled = true;
  button.textContent = "Creating payment request…";
  result.textContent = "";

  try {
    const response = await fetch(`${API_BASE}/api/payments/gcash`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderReference, amount })
    });

    if (!response.ok) throw new Error("Could not create payment. Check your backend setup.");

    const payment = await response.json();

    // Expected backend response:
    // { id: "provider-payment-id", qrCodeDataUrl: "data:image/png;base64,..." }
    if (
      !payment.id ||
      typeof payment.qrCodeDataUrl !== "string" ||
      !payment.qrCodeDataUrl.startsWith("data:image/png;base64,")
    ) {
      throw new Error("Backend response must include an id and PNG QR data URL.");
    }

    const box = document.createElement("div");
    box.className = "result-box";

    const heading = document.createElement("strong");
    heading.textContent = "Scan this QR with GCash";

    const image = document.createElement("img");
    image.className = "payment-qr";
    image.alt = "GCash payment QR code";
    image.src = payment.qrCodeDataUrl;

    const details = document.createElement("p");
    details.textContent = `Order ${orderReference} · ₱${amount.toFixed(2)}`;

    const status = document.createElement("p");
    status.id = "paymentStatus";
    status.textContent = "Waiting for payment provider confirmation…";

    box.append(heading, image, details, status);
    result.replaceChildren(box);
    form.reset();

    monitorPaymentStatus(payment.id);
  } catch (error) {
    result.textContent = error.message || "Payment request failed.";
  } finally {
    button.disabled = false;
    button.textContent = "Generate GCash QR";
  }
}

function monitorPaymentStatus(paymentId) {
  if (paymentPollTimer) clearInterval(paymentPollTimer);

  const startedAt = Date.now();
  const timeoutMs = 5 * 60 * 1000;

  paymentPollTimer = setInterval(async () => {
    const status = document.getElementById("paymentStatus");

    if (!status || Date.now() - startedAt >= timeoutMs) {
      clearInterval(paymentPollTimer);
      paymentPollTimer = null;
      if (status) status.textContent = "Still awaiting confirmation. Check the order status.";
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE}/api/payments/${encodeURIComponent(paymentId)}`
      );

      if (!response.ok) return;

      const payment = await response.json();

      if (payment.status === "paid") {
        status.textContent = "Payment confirmed by the payment provider.";
        clearInterval(paymentPollTimer);
        paymentPollTimer = null;
      } else if (payment.status === "failed" || payment.status === "cancelled") {
        status.textContent = "Payment was not completed. Create a new request to try again.";
        clearInterval(paymentPollTimer);
        paymentPollTimer = null;
      }
    } catch {
      status.textContent = "Could not check status right now. Retrying…";
    }
  }, 3000);
}