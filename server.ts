import express from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";
import { FygaroPaymentService } from "./backend/services/FygaroPaymentService";
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getFirestore,
  collection,
  getDocs
} from "firebase/firestore";
import firebaseConfig from "./firebase-applet-config.json";
import { NotificationService } from "./backend/services/NotificationService";
import { OFFICIAL_SHIPPING_RATES, resolveShippingRate } from "./src/lib/shippingZones";
import { ShippingRate } from "./src/types";
import sgMail from "@sendgrid/mail";

const appFirebase = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(appFirebase, firebaseConfig.firestoreDatabaseId);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STATIC_SITEMAP_ROUTES: Array<{ path: string; changefreq: string; priority: string }> = [
  { path: "/", changefreq: "daily", priority: "1.0" },
  { path: "/shop", changefreq: "daily", priority: "0.9" },
  { path: "/residential", changefreq: "weekly", priority: "0.9" },
  { path: "/commercial", changefreq: "weekly", priority: "0.9" },
  { path: "/battery", changefreq: "weekly", priority: "0.8" },
  { path: "/financing", changefreq: "weekly", priority: "0.8" },
  { path: "/services", changefreq: "weekly", priority: "0.8" },
  { path: "/case-studies", changefreq: "weekly", priority: "0.8" },
  { path: "/solar", changefreq: "weekly", priority: "0.8" },
  { path: "/book", changefreq: "weekly", priority: "0.8" },
  { path: "/about", changefreq: "monthly", priority: "0.7" },
  { path: "/contact", changefreq: "monthly", priority: "0.7" },
  { path: "/faq", changefreq: "monthly", priority: "0.7" },
  { path: "/warranty", changefreq: "monthly", priority: "0.6" },
  { path: "/delivery", changefreq: "monthly", priority: "0.6" },
  { path: "/returns", changefreq: "monthly", priority: "0.6" },
  { path: "/privacy", changefreq: "monthly", priority: "0.5" },
  { path: "/terms", changefreq: "monthly", priority: "0.5" },
];

const FALLBACK_PRODUCT_SLUGS = [
  "solar-street-light-spas-2-0",
  "solar-street-light-spas-4-0",
  "al-s-solar-energy-storage-1-2kw",
  "solar-box-1kw",
  "12kw-starter-system-deye-hybrid",
];

const KNOWN_EXACT_ROUTES = new Set<string>([
  "/",
  "/residential",
  "/commercial",
  "/battery",
  "/financing",
  "/services",
  "/case-studies",
  "/past-installations",
  "/about",
  "/faq",
  "/contact",
  "/book",
  "/about-us",
  "/contact-us",
  "/products",
  "/products/ols/products",
  "/products/ols/products/pv-solar-system-for-homes",
  "/products/ols/products/pv-solar-system-for-business",
  "/products/ols/cart",
  "/m/account",
  "/m/orders",
  "/m/create-account",
  "/m/bookings",
  "/privacy-policy",
  "/terms-and-conditions",
  "/shop",
  "/cart",
  "/checkout",
  "/account",
  "/solar",
  "/solar-packages",
  "/quote",
  "/warranty",
  "/delivery",
  "/returns",
  "/privacy",
  "/terms",
  "/solaradmin",
]);

const PRIVATE_NOINDEX_PREFIXES = ["/solaradmin", "/cart", "/checkout", "/account"];

function isKnownAppRoute(rawPathname: string): boolean {
  const normalized =
    rawPathname.length > 1 && rawPathname.endsWith("/")
      ? rawPathname.slice(0, -1)
      : rawPathname;

  if (KNOWN_EXACT_ROUTES.has(normalized)) return true;
  if (normalized.startsWith("/solaradmin/")) return true;
  if (/^\/product\/[^/]+$/.test(normalized)) return true;
  return false;
}

function isPrivateNoindexRoute(rawPathname: string): boolean {
  return PRIVATE_NOINDEX_PREFIXES.some(
    (prefix) => rawPathname === prefix || rawPathname.startsWith(`${prefix}/`)
  );
}

function resolveRequestOrigin(req: express.Request): string {
  const forwardedProto = (req.headers["x-forwarded-proto"] || "").toString().split(",")[0].trim();
  const forwardedHost = (req.headers["x-forwarded-host"] || "").toString().split(",")[0].trim();
  const host = forwardedHost || req.get("host") || "localhost:3000";
  const isLocal = /^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(host);
  const proto = forwardedProto || (isLocal ? req.protocol : "https");
  return `${proto}://${host}`.replace(/\/$/, "");
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

let cachedProductSlugs: { slugs: string[]; expiresAt: number } | null = null;
const SITEMAP_CACHE_TTL_MS = 5 * 60 * 1000;

async function getSitemapProductSlugs(): Promise<string[]> {
  const now = Date.now();
  if (cachedProductSlugs && cachedProductSlugs.expiresAt > now) {
    return cachedProductSlugs.slugs;
  }

  const slugSet = new Set<string>(FALLBACK_PRODUCT_SLUGS);
  try {
    const snap = await getDocs(collection(db, "products"));
    snap.forEach((docSnap) => {
      const data = docSnap.data() as { id?: string; status?: string };
      if (data.status && data.status.toLowerCase() === "draft") return;
      const slug = (data.id || docSnap.id || "").trim();
      if (slug && /^[a-zA-Z0-9_-]+$/.test(slug)) {
        slugSet.add(slug);
      }
    });
  } catch {
    // Fall back gracefully to built-in catalog slugs when Firestore is unreachable
  }

  const slugs = Array.from(slugSet);
  cachedProductSlugs = { slugs, expiresAt: now + SITEMAP_CACHE_TTL_MS };
  return slugs;
}

async function startServer() {
  await NotificationService.seedTemplates().catch(e => console.error("Error seeding notification templates:", e));

  const app = express();
  const PORT = 3000;

  app.set("trust proxy", true);

  // Enforce HTTPS on non-local forwarded traffic and attach baseline security headers
  app.use((req, res, next) => {
    const host = (req.headers["x-forwarded-host"] || req.get("host") || "").toString().split(",")[0].trim();
    const isLocalHost = /^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?$/i.test(host);
    const forwardedProto = (req.headers["x-forwarded-proto"] || "").toString().split(",")[0].trim().toLowerCase();

    if (!isLocalHost && forwardedProto === "http") {
      res.redirect(301, `https://${host}${req.originalUrl}`);
      return;
    }

    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    if (!isLocalHost && (forwardedProto === "https" || req.secure)) {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }

    if (isPrivateNoindexRoute(req.path)) {
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
    }

    next();
  });

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Dynamic robots.txt anchored to active deployed origin
  app.get("/robots.txt", (req, res) => {
    const origin = resolveRequestOrigin(req);
    const body = [
      "# Essential Solar Jamaica Robots Exclusion File",
      "User-agent: *",
      "Allow: /",
      "",
      "# Exclude private portal and checkout utilities from indexing",
      "Disallow: /solaradmin",
      "Disallow: /solaradmin/",
      "Disallow: /admin",
      "Disallow: /admin/",
      "Disallow: /cart",
      "Disallow: /cart/",
      "Disallow: /checkout",
      "Disallow: /checkout/",
      "Disallow: /account",
      "Disallow: /account/",
      "",
      `Sitemap: ${origin}/sitemap.xml`,
      "",
    ].join("\n");

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.send(body);
  });

  // Dynamic sitemap.xml anchored to active deployed origin + active catalog
  app.get("/sitemap.xml", async (req, res) => {
    try {
      const origin = resolveRequestOrigin(req);
      const today = new Date().toISOString().split("T")[0];
      const productSlugs = await getSitemapProductSlugs();

      const urls = [
        ...STATIC_SITEMAP_ROUTES.map((entry) => ({
          loc: `${origin}${entry.path === "/" ? "" : entry.path}`,
          lastmod: today,
          changefreq: entry.changefreq,
          priority: entry.priority,
        })),
        ...productSlugs.map((slug) => ({
          loc: `${origin}/product/${encodeURIComponent(slug)}`,
          lastmod: today,
          changefreq: "weekly",
          priority: "0.7",
        })),
      ];

      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...urls.map(
          (u) =>
            `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
        ),
        "</urlset>",
        "",
      ].join("\n");

      res.setHeader("Content-Type", "application/xml; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=900");
      res.send(xml);
    } catch (err) {
      console.error("GET /sitemap.xml error:", err);
      res.status(500).send("Unable to generate sitemap");
    }
  });

  // Server-side form validation route shared by Contact, Consultation, Quote & Inquiry forms
  app.post("/api/forms/validate", (req, res) => {
    const body = req.body || {};
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const requirePhone = Boolean(body.requirePhone);
    const requireMessage = Boolean(body.requireMessage);

    const errors: Record<string, string> = {};

    if (!name || name.length < 2) {
      errors.name = "Please enter your full name (at least 2 characters).";
    } else if (name.length > 120) {
      errors.name = "Name must be 120 characters or fewer.";
    }

    if (!email) {
      errors.email = "Please enter your email address.";
    } else if (!EMAIL_REGEX.test(email) || email.length > 200) {
      errors.email = "Please enter a valid email address (e.g. name@example.com).";
    }

    if (requirePhone && !phone) {
      errors.phone = "Please enter your phone number.";
    } else if (phone && (phone.length < 7 || phone.length > 30)) {
      errors.phone = "Please enter a valid phone number.";
    }

    if (requireMessage && !message) {
      errors.message = "Please include a brief message or project details.";
    } else if (message.length > 2000) {
      errors.message = "Message must be 2,000 characters or fewer.";
    }

    if (Object.keys(errors).length > 0) {
      res.status(400).json({ valid: false, errors });
      return;
    }

    res.json({
      valid: true,
      sanitized: { name, email: email.toLowerCase(), phone, message },
    });
  });

  // API routes must be registered before Vite SPA middleware.
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "Essential Solar Hyper-Secure Payment Gateway", provider: "Fygaro" });
  });

  app.get("/api/shipping/rates", async (req, res) => {
    try {
      const activeFlag = req.query.active === "true";
      const ratesRef = collection(db, "shipping_rates");
      const ratesSnap = await getDocs(ratesRef);
      let rates: ShippingRate[] = ratesSnap.docs.map(
        (d) => ({ id: d.id, ...d.data() } as ShippingRate)
      );

      if (rates.length === 0) {
        rates = OFFICIAL_SHIPPING_RATES;
      }

      if (activeFlag) {
        rates = rates.filter((r) => r.is_active === true);
      }

      rates.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
      res.json(rates);
    } catch (err: any) {
      console.error("GET /api/shipping/rates error:", err);
      res.status(500).json({ error: "Failed to retrieve shipping rates" });
    }
  });

  app.get("/api/shipping/rate", async (req, res) => {
    try {
      const parishParam = (req.query.parish || "").toString().trim();
      const cityParam = (req.query.city || "").toString().trim();
      const addressParam = (req.query.address || "").toString().trim();
      const subtotalParam = parseFloat(req.query.subtotal?.toString() || "0");

      if (!parishParam && !cityParam && !addressParam) {
        res.status(400).json({ error: "Parish query parameter is required" });
        return;
      }

      const ratesRef = collection(db, "shipping_rates");
      const ratesSnap = await getDocs(ratesRef);
      const rates = ratesSnap.docs.map((d) => ({ id: d.id, ...d.data() } as ShippingRate));

      const matched = resolveShippingRate(rates, {
        parish: parishParam,
        city: cityParam,
        address: addressParam,
      });

      if (!matched) {
        res.status(404).json({ error: `Shipping rate for parish '${parishParam}' not found` });
        return;
      }

      let finalRate = matched.rate || 0;
      let isFree = false;

      if (matched.free_shipping_threshold !== undefined && matched.free_shipping_threshold !== null) {
        if (subtotalParam >= matched.free_shipping_threshold) {
          finalRate = 0;
          isFree = true;
        }
      }

      res.json({
        rate: finalRate,
        free_shipping: isFree,
        estimated_days: matched.estimated_days || "1-2 business days",
        rateId: matched.id,
        parishName: matched.name,
      });
    } catch (err: any) {
      console.error("GET /api/shipping/rate error:", err);
      res.status(500).json({ error: "Failed to calculate shipping rate" });
    }
  });

  app.get("/api/pickup/locations", async (req, res) => {
    try {
      const pickupRef = collection(db, "pickup_locations");
      const snap = await getDocs(pickupRef);
      const locations = snap.docs.map(d => d.data());
      const activeLocs = locations.filter(loc => loc.is_active === true);
      res.json(activeLocs);
    } catch (err: any) {
      console.error("GET /api/pickup/locations error:", err);
      res.status(500).json({ error: "Failed to retrieve pickup locations" });
    }
  });

  app.post("/api/payments/fygaro/checkout", async (req, res) => {
    try {
      const payload = req.body;
      if (
        !payload ||
        typeof payload.customerEmail !== "string" ||
        !EMAIL_REGEX.test(payload.customerEmail.trim()) ||
        !Array.isArray(payload.cartItems) ||
        payload.cartItems.length === 0
      ) {
        res.status(400).json({ error: "Missing or invalid required parameters: valid customerEmail and cartItems are required." });
        return;
      }

      const result = await FygaroPaymentService.initializeCheckout(payload);
      res.json({
        success: true,
        orderId: result.orderId,
        checkoutUrl: result.checkoutUrl,
        paymentReference: result.paymentReference
      });
    } catch (error: any) {
      console.error("[Backend] Error initiating Fygaro payment session:", error);
      res.status(500).json({ error: error.message || "Failed to initialize Fygaro secure checkout session" });
    }
  });

  app.post("/api/payments/fygaro/webhook", async (req, res) => {
    try {
      const { orderId, reference, amount, status, signature } = req.body;
      
      if (!orderId || !reference || amount === undefined || !status) {
        res.status(400).json({ error: "Invalid webhook payload parameters." });
        return;
      }

      console.log(`[Backend Webhook] Received payment verification hook for Order ${orderId}, total: ${amount}, status: ${status}`);

      const response = await FygaroPaymentService.verifyWebhook({
        orderId,
        reference,
        amount: parseFloat(amount),
        status,
        signature
      });

      if (!response.success) {
        res.status(400).json(response);
        return;
      }

      res.json(response);
    } catch (error: any) {
      console.error("[Backend Webhook] Error inside payment hook callback handler:", error);
      res.status(500).json({ error: error.message || "Server error verifying transaction status" });
    }
  });

  app.post("/api/payments/fygaro/reconcile", async (req, res) => {
    try {
      const { orderId, officerName, reason } = req.body;
      if (!orderId || !officerName || !reason) {
        res.status(400).json({ error: "Credentials missing: orderId, officerName, and override reason are required" });
        return;
      }

      const result = await FygaroPaymentService.reconcileManual(orderId, officerName, reason);
      res.json(result);
    } catch (error: any) {
      console.error("[Backend Bypass] Manual reconciliator error:", error);
      res.status(500).json({ error: error.message || "Process reconciliation exception" });
    }
  });

  app.post("/api/notifications/test-connection", async (req, res) => {
    try {
      const { apiKey } = req.body;
      if (!apiKey) {
        res.status(400).json({ error: "SendGrid API Key is required." });
        return;
      }
      
      const response = await fetch("https://api.sendgrid.com/v3/scopes", {
        headers: {
          Authorization: `Bearer ${apiKey}`
        }
      });

      if (response.ok) {
        res.json({ message: "✓ Connected - Valid API Key" });
      } else {
        const err = await response.json().catch(() => ({}));
        res.status(401).json({ error: err.errors?.[0]?.message || "Invalid API Key or unauthorized contact." });
      }
    } catch (err: any) {
      console.error("Test connection exception:", err);
      res.status(500).json({ error: err.message || "Failed to contact SendGrid server." });
    }
  });

  app.post("/api/notifications/send", async (req, res) => {
    try {
      const { event_trigger, to, data } = req.body;
      if (!event_trigger || typeof to !== "string" || !EMAIL_REGEX.test(to.trim())) {
        res.status(400).json({ error: "Missing or invalid required fields: event_trigger and valid recipient email are required." });
        return;
      }
      const result = await NotificationService.sendNotification(event_trigger, to.trim(), data || {});
      res.json({ success: true, ...result });
    } catch (err: any) {
      console.error("Async programmatic sendNotification error:", err);
      res.status(500).json({ error: err.message || "Failed to dispatch notification." });
    }
  });

  app.post("/api/notifications/test", async (req, res) => {
    try {
      const { template_id, to_email, subject, body_html, order_id } = req.body;
      if (typeof to_email !== "string" || !EMAIL_REGEX.test(to_email.trim())) {
        res.status(400).json({ error: "A valid To Email is required for test dispatch." });
        return;
      }

      const origin = resolveRequestOrigin(req);
      let sampleData: Record<string, any> = {
        customer_name: "Nils J. Patterson",
        order_number: order_id || "#90281",
        fulfillment_type: "shipping",
        shipping_parish: "St. James",
        shipping_cost: 3500,
        subtotal: 385000,
        total: 388500,
        grand_total: 388500,
        shipping_address: "15 Sunset Blvd, Montego Bay",
        pickup_location_name: "Kingston Main Warehouse",
        pickup_location_address: "23 Hope Road, Kingston 6, Jamaica",
        pickup_hours: "Mon - Fri, 8:00 AM - 5:00 PM",
        date: new Date().toLocaleDateString('en-US'),
        tracking_link: `${origin}/account?track=1&ref=90281`,
        cancellation_reason: "Customer requested cancellation with appropriate refund terms",
        product_name: "Solar Street Light – SpaS 2.0",
        available: 4,
        product_sku: "ES-SPAS-20"
      };

      if (subject && body_html) {
        const settings = await NotificationService.getSettings();
        const fromName = settings.default_from_name || "Essential Solar Jamaica";
        const fromEmail = settings.default_from_email || "noreply@essentialsolar.jm";
        const replyTo = settings.reply_to_email || "support@essentialsolar.jm";

        sampleData.lineItems = [
          { productName: "Solar Street Light – SpaS 2.0", quantity: 2, price: 100000 },
          { productName: "Solar Box – 1 kW", quantity: 1, price: 138000 }
        ];

        const subtotalVal = sampleData.subtotal || 0;
        const shippingCostVal = sampleData.shipping_cost || 0;
        const grandTotalVal = sampleData.total || 0;

        sampleData.subtotal = `$${subtotalVal.toLocaleString()} JMD`;
        sampleData.shipping_cost = `$${shippingCostVal.toLocaleString()} JMD`;
        sampleData.grand_total = `$${grandTotalVal.toLocaleString()} JMD`;

        let itemsTable = `
          <table style="width: 100%; border-collapse: collapse; margin: 15px 0; font-family: sans-serif; font-size: 14px;">
            <thead>
              <tr style="border-bottom: 2px solid #e2e8f0; text-align: left; background-color: #f8fafc;">
                <th style="padding: 10px; font-weight: 600; color: #334155;">Product</th>
                <th style="padding: 10px; font-weight: 600; color: #334155; text-align: center;">Qty</th>
                <th style="padding: 10px; font-weight: 600; color: #334155; text-align: right;">Price</th>
                <th style="padding: 10px; font-weight: 600; color: #334155; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
        `;
        for (const item of sampleData.lineItems) {
          const itemTotal = item.price * item.quantity;
          itemsTable += `
            <tr style="border-bottom: 1px solid #edf2f7;">
              <td style="padding: 10px; color: #2d3748;">${item.productName}</td>
              <td style="padding: 10px; color: #2d3748; text-align: center;">${item.quantity}</td>
              <td style="padding: 10px; color: #2d3748; text-align: right;">$${item.price.toLocaleString()} JMD</td>
              <td style="padding: 10px; color: #1a1a1a; text-align: right; font-weight: 600;">$${itemTotal.toLocaleString()} JMD</td>
            </tr>
          `;
        }
        itemsTable += `</tbody></table>`;
        sampleData.order_items_table = itemsTable;

        const interpolateMock = (text: string, data: any) => {
          let output = text;
          for (const [key, value] of Object.entries(data)) {
            const p = new RegExp(`{{${key}}}`, 'g');
            output = output.replace(p, value !== undefined && value !== null ? String(value) : '');
          }
          return output;
        };

        const compiledSubject = interpolateMock(subject, sampleData);
        const compiledBody = interpolateMock(body_html, sampleData);

        const apiKey = process.env.SENDGRID_API_KEY?.trim();
        if (!apiKey) {
          res.status(400).json({
            error: "Email delivery is not configured yet. Add SENDGRID_API_KEY in your environment settings to send live emails."
          });
          return;
        }
        sgMail.setApiKey(apiKey);

        const sgPayload: any = {
          to: to_email.trim(),
          from: { name: fromName, email: fromEmail },
          replyTo: replyTo,
          subject: compiledSubject,
          html: compiledBody,
          text: compiledBody.replace(/<[^>]*>/g, '')
        };

        if (settings.bcc_admin && settings.admin_email && to_email.trim() !== settings.admin_email) {
          sgPayload.bcc = settings.admin_email;
        }

        await sgMail.send(sgPayload);
        res.json({ success: true, message: "Test email dispatched successfully." });
      } else if (template_id) {
        sampleData.lineItems = [
          { productName: "Solar Street Light – SpaS 2.0", quantity: 2, price: 100000 },
          { productName: "Solar Box – 1 kW", quantity: 1, price: 138000 }
        ];
        const result = await NotificationService.sendNotification(template_id, to_email.trim(), sampleData);
        if (result.skipped) {
          res.status(400).json({
            error: "Email delivery is not configured yet. Add SENDGRID_API_KEY in your environment settings to send live emails."
          });
          return;
        }
        res.json({ success: true, message: "Test email dispatched successfully." });
      } else {
         res.status(400).json({ error: "Missing required fields. Provide template_id or custom subject and html." });
      }
    } catch (err: any) {
      console.error("Test email dispatch service error:", err);
      res.status(500).json({ error: err.message || "Failed to dispatch test notification email." });
    }
  });

  // Unknown API routes return clean JSON 404
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });

    // Return true HTTP 404 for unknown HTML page navigations in dev while rendering the SPA <NotFound /> view
    app.use(async (req, res, next) => {
      if (
        req.method !== "GET" ||
        req.path.startsWith("/@") ||
        req.path.startsWith("/src/") ||
        req.path.startsWith("/node_modules/") ||
        req.path.startsWith("/assets/") ||
        path.extname(req.path) !== "" ||
        isKnownAppRoute(req.path)
      ) {
        next();
        return;
      }

      const accept = (req.headers.accept || "").toString();
      if (!accept.includes("text/html") && !accept.includes("*/*")) {
        next();
        return;
      }

      try {
        const indexPath = path.join(process.cwd(), "index.html");
        const rawHtml = fs.readFileSync(indexPath, "utf-8");
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        res
          .status(404)
          .setHeader("Content-Type", "text/html; charset=utf-8")
          .setHeader("X-Robots-Tag", "noindex, follow")
          .end(transformed);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(
      express.static(distPath, {
        maxAge: "7d",
        setHeaders: (res, filePath) => {
          if (filePath.endsWith(".html")) {
            res.setHeader("Cache-Control", "no-cache");
          }
        },
      })
    );
    app.get('*', (req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (!isKnownAppRoute(req.path)) {
        res.status(404).setHeader("X-Robots-Tag", "noindex, follow").sendFile(indexFile);
        return;
      }
      res.sendFile(indexFile);
    });
  }

  // Ingress routing requires port 3000.
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Full-Stack Node Server Ready] App operational on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("[Server Crash] Failsafe shutdown:", error);
});
