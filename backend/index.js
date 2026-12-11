import { customerEmail } from "./email.js";
import { Elysia, t } from "elysia";
import { cors } from "@elysiajs/cors";
import nodemailer from "nodemailer";
import { MongoClient } from "mongodb";
import { SignJWT, jwtVerify } from "jose";
import { timingSafeEqual, createHash } from "node:crypto";
const {
  EMAIL_PROVIDER = "smtp",
  BREVO_API_KEY,
  BREVO_SENDER_EMAIL,
  BREVO_SENDER_NAME = "AURELIS - The Residences",
  SMTP_USER,
  SMTP_PASS,
  BOOKING_TO,
  FRONTEND_URL,
  PORT,
  CONFIRMATION_EMAIL,
  MONGODB_URI,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  JWT_SECRET,
} = process.env;
if (
  !MONGODB_URI ||
  !ADMIN_EMAIL ||
  !ADMIN_PASSWORD ||
  ADMIN_PASSWORD.length < 12 ||
  !JWT_SECRET ||
  JWT_SECRET.length < 32
)
  throw Error(
    "Configure MongoDB, admin password (12+ characters) and JWT secret (32+ characters).",
  );
if (!["smtp", "brevo"].includes(EMAIL_PROVIDER)) {
  throw Error("EMAIL_PROVIDER must be smtp or brevo");
}
const emailConfigured = Boolean(BOOKING_TO && (
  EMAIL_PROVIDER === "brevo"
    ? BREVO_API_KEY && BREVO_SENDER_EMAIL
    : SMTP_USER && SMTP_PASS
));
if (!emailConfigured) throw Error("Configure BOOKING_TO and credentials for the selected email provider");
const client = new MongoClient(MONGODB_URI);
await client.connect();
const bookings = client.db("aurelis").collection("bookings");
await bookings.createIndex({ reference: 1 }, { unique: true });
const key = new TextEncoder().encode(JWT_SECRET),
  origin = FRONTEND_URL || "http://localhost:3000";
const mail = EMAIL_PROVIDER === "smtp" ? nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: { user: SMTP_USER, pass: SMTP_PASS },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 20000,
}) : null;
const same = (a, b) =>
  timingSafeEqual(
    createHash("sha256").update(a).digest(),
    createHash("sha256").update(b).digest(),
  );
const validDate = (d) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d) &&
  Number.isFinite(Date.parse(d)) &&
  new Date(d).toISOString().slice(0, 10) === d &&
  d >= new Date().toISOString().slice(0, 10);
const fail = (set, status, error) => {
  set.status = status;
  return { error };
};
const limits = new Map();
function limited(k, max) {
  const now = Date.now();
  let v = limits.get(k);
  if (!v || now - v.start > 60000) v = { start: now, count: 0 };
  v.count++;
  limits.set(k, v);
  return v.count > max;
}
async function authorized(request) {
  try {
    const token = request.headers
      .get("authorization")
      ?.match(/^Bearer (.+)$/)?.[1];
    if (!token) return false;
    const { payload } = await jwtVerify(token, key, {
      issuer: "aurelis",
      audience: "admin",
      algorithms: ["HS256"],
    });
    return payload.sub === ADMIN_EMAIL;
  } catch {
    return false;
  }
}
async function send(to, subject, text, replyTo, html) {
  if (EMAIL_PROVIDER === "brevo") {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": BREVO_API_KEY,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: BREVO_SENDER_NAME, email: BREVO_SENDER_EMAIL },
        to: [{ email: to }],
        subject,
        textContent: text,
        ...(html ? { htmlContent: html } : {}),
        ...(replyTo ? { replyTo: { email: replyTo } } : {}),
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) {
      const details = await response.json().catch(() => ({}));
      throw Error(`Brevo HTTP ${response.status}: ${details.code || "request failed"}`);
    }
    const result = await response.json();
    if (!result.messageId) throw Error("Brevo did not return a message ID");
    return;
  }
  const info = await mail.sendMail({
    from: `"AURELIS - The Residences" <${SMTP_USER}>`,
    to,
    subject,
    text,
    replyTo,
    html,
  });
  if (!info.accepted.length) throw Error("SMTP did not accept recipient");
}
const app = new Elysia()
  .use(
    cors({
      origin,
      methods: ["GET", "POST", "PATCH", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  )
  .get("/health", () => ({ ok: true }))
  .post(
    "/book",
    async ({ body, set, request }) => {
      if (
        request.headers.get("origin") &&
        request.headers.get("origin") !== origin
      )
        return fail(set, 403, "Origin not allowed");
      if (limited("booking", 10)) return fail(set, 429, "Try again later");
      if (!emailConfigured)
        return fail(set, 503, "Email not configured");
      if (
        !validDate(body.date) ||
        !/^\+?[\d ()-]{7,25}$/.test(body.phone) ||
        body.phone.replace(/\D/g, "").length < 7 ||
        body.name.trim().length < 2
      )
        return fail(set, 400, "Invalid booking details");
      const reference = "AUR-" + crypto.randomUUID().slice(0, 8).toUpperCase();
      await bookings.insertOne({
        ...body,
        reference,
        status: "pending",
        createdAt: new Date(),
        adminEmailSent: false,
        acknowledgementSent: false,
      });
      let adminEmailSent = false,
        confirmationSent = false;
      try {
        await send(
          BOOKING_TO,
          `AURELIS viewing request ${reference}`,
          Object.entries({ ...body, reference })
            .map(([k, v]) => `${k}: ${v}`)
            .join("\n"),
          body.email,
        );
        adminEmailSent = true;
      } catch (e) {
        console.error("Booking notification:", e.code, e.message);
      }
      if (CONFIRMATION_EMAIL === "true") {
        try {
          const email = customerEmail({ ...body, reference }, "pending");
          await send(
            body.email,
            `AURELIS | Request received ${reference}`,
            email.text,
            BOOKING_TO,
            email.html,
          );
          confirmationSent = true;
        } catch (e) {
          console.error("Acknowledgement:", e.code, e.message);
        }
      }
      await bookings.updateOne(
        { reference },
        { $set: { adminEmailSent, acknowledgementSent: confirmationSent } },
      );
      return {
        ok: true,
        reference,
        status: "pending",
        confirmationSent,
        adminEmailSent,
      };
    },
    {
      body: t.Object({
        name: t.String({ minLength: 2, maxLength: 120 }),
        email: t.String({ format: "email", maxLength: 120 }),
        phone: t.String({ maxLength: 25 }),
        date: t.String({ maxLength: 10 }),
        message: t.String({ maxLength: 1000 }),
        property: t.String({ maxLength: 200 }),
      }),
    },
  )
  .post(
    "/admin/login",
    async ({ body, set }) => {
      if (limited("login", 8)) return fail(set, 429, "Try again in a minute");
      if (
        !same(body.email, ADMIN_EMAIL) ||
        !same(body.password, ADMIN_PASSWORD)
      )
        return fail(set, 401, "Invalid credentials");
      return {
        token: await new SignJWT({})
          .setProtectedHeader({ alg: "HS256" })
          .setSubject(ADMIN_EMAIL)
          .setIssuer("aurelis")
          .setAudience("admin")
          .setIssuedAt()
          .setExpirationTime("1h")
          .sign(key),
      };
    },
    {
      body: t.Object({
        email: t.String({ maxLength: 120 }),
        password: t.String({ maxLength: 256 }),
      }),
    },
  )
  .get("/admin/bookings", async ({ request, set }) => {
    if (!(await authorized(request))) return fail(set, 401, "Unauthorized");
    return {
      bookings: await bookings
        .find({})
        .sort({ createdAt: -1 })
        .limit(200)
        .toArray(),
    };
  })
  .patch(
    "/admin/bookings/:reference",
    async ({ request, set, params, body }) => {
      if (!(await authorized(request))) return fail(set, 401, "Unauthorized");
      if (
        body.status === "confirmed" &&
        (!validDate(body.date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(body.time))
      )
        return fail(set, 400, "Choose a valid date and time");
      const fields = {
        status: body.status,
        decidedAt: new Date(),
        viewingDate: body.status === "confirmed" ? body.date : null,
        viewingTime: body.status === "confirmed" ? body.time : null,
        decisionEmailSent: false,
      };
      const booking = await bookings.findOneAndUpdate(
        { reference: params.reference, status: "pending" },
        { $set: fields },
        { returnDocument: "after" },
      );
      if (!booking)
        return fail(set, 409, "Booking not found or already decided");
      return { ok: true, booking: await notifyDecision(booking) };
    },
    {
      body: t.Object({
        status: t.Union([t.Literal("confirmed"), t.Literal("rejected")]),
        date: t.String({ maxLength: 10 }),
        time: t.String({ maxLength: 5 }),
      }),
    },
  )
  .post(
    "/admin/bookings/:reference/retry",
    async ({ request, set, params }) => {
      if (!(await authorized(request))) return fail(set, 401, "Unauthorized");
      if (limited("retry", 10)) return fail(set, 429, "Try again later");
      const b = await bookings.findOne({
        reference: params.reference,
        status: { $in: ["confirmed", "rejected"] },
        decisionEmailSent: false,
      });
      if (!b) return fail(set, 409, "No unsent decision found");
      return { ok: true, booking: await notifyDecision(b) };
    },
  )
  .listen({ port: Number(PORT) || 3001, hostname: "0.0.0.0" });
async function notifyDecision(b) {
  let sent = false;
  try {
    const email = customerEmail(b, b.status);
    await send(
      b.email,
      `AURELIS | Viewing ${b.status} ${b.reference}`,
      email.text,
      BOOKING_TO,
      email.html,
    );
    sent = true;
  } catch (e) {
    console.error("Decision email:", e.code, e.message);
  }
  await bookings.updateOne(
    { reference: b.reference },
    { $set: { decisionEmailSent: sent } },
  );
  return { ...b, decisionEmailSent: sent };
}
console.log(`AURELIS backend running on ${app.server.port}`);
console.log(`Email provider: ${EMAIL_PROVIDER}`);
