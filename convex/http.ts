import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

const http = httpRouter();

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...CORS_HEADERS,
    },
  });
}

function corsPreflight(): Response {
  return new Response(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

function extractClientIp(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp && cfIp.trim()) return cfIp.trim();

  const vercelFwd = req.headers.get("x-vercel-forwarded-for");
  if (vercelFwd && vercelFwd.trim()) {
    return vercelFwd.split(",")[0].trim();
  }

  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }

  const realIp = req.headers.get("x-real-ip");
  if (realIp && realIp.trim()) return realIp.trim();

  return "unknown";
}

function extractHeaderLocation(req: Request): string | undefined {
  const city =
    req.headers.get("cf-ipcity") || req.headers.get("x-vercel-ip-city");
  const region =
    req.headers.get("cf-region") || req.headers.get("x-vercel-ip-country-region");
  const country =
    req.headers.get("cf-ipcountry") || req.headers.get("x-vercel-ip-country");

  const parts = [city, region, country]
    .map((v) => (v ? decodeURIComponent(v).trim() : ""))
    .filter(Boolean);

  return parts.length > 0 ? parts.join(", ") : undefined;
}

http.route({
  path: "/chat/status",
  method: "OPTIONS",
  handler: httpAction(async () => corsPreflight()),
});

http.route({
  path: "/chat/status",
  method: "GET",
  handler: httpAction(async (ctx, req) => {
    const url = new URL(req.url);
    const conversationId = url.searchParams.get("conversation_id") || undefined;
    const ip = extractClientIp(req);

    const status = await ctx.runQuery(internal.guards.getVisitorStatus, {
      ip,
      conversation_id: conversationId,
    });

    return jsonResponse(status, 200);
  }),
});

http.route({
  path: "/chat/message",
  method: "OPTIONS",
  handler: httpAction(async () => corsPreflight()),
});

http.route({
  path: "/chat/message",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON body" }, 400);
    }

    if (typeof rawBody !== "object" || rawBody === null) {
      return jsonResponse({ error: "Invalid request payload" }, 400);
    }

    const body = rawBody as Record<string, unknown>;
    if (
      typeof body.conversation_id !== "string" ||
      !body.conversation_id.trim() ||
      typeof body.message !== "string" ||
      !body.message.trim()
    ) {
      return jsonResponse(
        { error: "conversation_id and message are required strings" },
        400
      );
    }

    const history: Array<{ role: "user" | "assistant"; content: string }> = [];
    if (Array.isArray(body.history)) {
      for (const item of body.history) {
        if (
          typeof item === "object" &&
          item !== null &&
          ((item as Record<string, unknown>).role === "user" ||
            (item as Record<string, unknown>).role === "assistant") &&
          typeof (item as Record<string, unknown>).content === "string"
        ) {
          history.push({
            role: (item as Record<string, unknown>).role as "user" | "assistant",
            content: (item as Record<string, unknown>).content as string,
          });
        }
      }
    }

    const ip = extractClientIp(req);
    const location = extractHeaderLocation(req);
    const userAgent = req.headers.get("user-agent") || undefined;

    try {
      const result = await ctx.runAction(internal.chat.handleHttpMessage, {
        conversation_id: body.conversation_id.trim(),
        message: body.message,
        history,
        ip,
        location,
        user_agent: userAgent,
      });

      return jsonResponse(result, 200);
    } catch (err: any) {
      console.error("Chat HTTP error:", err);
      return jsonResponse(
        { error: err?.message || "Failed to process chat message", rate_limited: true },
        500
      );
    }
  }),
});

http.route({
  path: "/chat/request-otp",
  method: "OPTIONS",
  handler: httpAction(async () => corsPreflight()),
});

http.route({
  path: "/chat/request-otp",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return jsonResponse({ ok: false, error: "Invalid JSON body" }, 400);
    }

    if (typeof rawBody !== "object" || rawBody === null) {
      return jsonResponse({ ok: false, error: "Invalid request payload" }, 400);
    }

    const body = rawBody as Record<string, unknown>;
    if (
      typeof body.conversation_id !== "string" ||
      !body.conversation_id.trim() ||
      typeof body.email !== "string" ||
      !body.email.trim()
    ) {
      return jsonResponse(
        { ok: false, error: "conversation_id and email are required" },
        400
      );
    }

    const ip = extractClientIp(req);
    const result = await ctx.runAction(internal.email.sendVerificationOtp, {
      ip,
      conversation_id: body.conversation_id.trim(),
      email: body.email.trim(),
    });

    return jsonResponse(result, result.ok ? 200 : 400);
  }),
});

http.route({
  path: "/chat/verify-otp",
  method: "OPTIONS",
  handler: httpAction(async () => corsPreflight()),
});

http.route({
  path: "/chat/verify-otp",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return jsonResponse({ ok: false, error: "Invalid JSON body" }, 400);
    }

    if (typeof rawBody !== "object" || rawBody === null) {
      return jsonResponse({ ok: false, error: "Invalid request payload" }, 400);
    }

    const body = rawBody as Record<string, unknown>;
    if (
      typeof body.conversation_id !== "string" ||
      !body.conversation_id.trim() ||
      typeof body.email !== "string" ||
      !body.email.trim() ||
      typeof body.code !== "string" ||
      !body.code.trim()
    ) {
      return jsonResponse(
        { ok: false, error: "conversation_id, email, and code are required" },
        400
      );
    }

    const ip = extractClientIp(req);
    const result = await ctx.runMutation(internal.guards.verifyEmailOtp, {
      ip,
      conversation_id: body.conversation_id.trim(),
      email: body.email.trim(),
      code: body.code.trim(),
    });

    return jsonResponse(result, result.ok ? 200 : 400);
  }),
});

http.route({
  path: "/chat/validate-email",
  method: "OPTIONS",
  handler: httpAction(async () => corsPreflight()),
});

http.route({
  path: "/chat/validate-email",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return jsonResponse({ valid: false, reason: "Invalid JSON body" }, 400);
    }

    if (
      typeof rawBody !== "object" ||
      rawBody === null ||
      typeof (rawBody as Record<string, unknown>).email !== "string"
    ) {
      return jsonResponse({ valid: false, reason: "Email is required." }, 400);
    }

    const email = ((rawBody as Record<string, unknown>).email as string).trim();
    const result = await ctx.runAction(internal.email.validateVisitorEmail, {
      email,
    });

    return jsonResponse(result, result.valid ? 200 : 400);
  }),
});

export default http;
