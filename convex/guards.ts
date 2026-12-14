import { internalMutation, internalQuery, mutation, query, MutationCtx } from "./_generated/server";
import { v } from "convex/values";

export const FREE_MESSAGES_PER_CONVERSATION = 4;
export const FREE_MESSAGES_PER_IP_WINDOW = 6;
export const MAX_VERIFIED_MESSAGES_PER_CONVERSATION = 12;
export const MAX_OFF_TOPIC_STRIKES = 3;
export const IP_WINDOW_MS = 24 * 60 * 60 * 1000;
export const OTP_TTL_MS = 10 * 60 * 1000;
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
export const MAX_OTP_REQUESTS_PER_IP_HOUR = 4;
export const MAX_OTP_ATTEMPTS = 5;

async function sha256(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function isKnownIp(ip: string): boolean {
  return Boolean(ip && ip !== "unknown");
}

/**
 * Check current access status for a visitor IP and conversation ID.
 * Does not call the LLM or mutate counters.
 */
export const getVisitorStatus = internalQuery({
  args: {
    ip: v.string(),
    conversation_id: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const ipGuard = isKnownIp(args.ip)
      ? await ctx.db
          .query("ip_guards")
          .withIndex("by_ip", (q) => q.eq("ip", args.ip))
          .first()
      : null;

    const lead = args.conversation_id
      ? await ctx.db
          .query("leads")
          .withIndex("by_conversation_id", (q) =>
            q.eq("conversation_id", args.conversation_id!)
          )
          .first()
      : null;

    const ipBlocked = Boolean(ipGuard?.blocked);
    const conversationLocked = Boolean(lead?.locked);
    const verifiedEmail = lead?.verified_email || ipGuard?.verified_email || null;
    const strikes = Math.max(
      lead?.off_topic_strikes ?? 0,
      ipGuard?.off_topic_strikes ?? 0
    );

    return {
      blocked: ipBlocked,
      locked: ipBlocked || conversationLocked,
      lock_reason: ipGuard?.block_reason || lead?.lock_reason || null,
      strikes,
      verified_email: verifiedEmail,
      user_message_count: lead?.user_message_count ?? 0,
      has_location: Boolean(lead?.visitor_location || ipGuard?.location),
    };
  },
});

/**
 * Evaluate and record an incoming user message before running the LLM.
 * Enforces IP blocks, conversation locks, message limits, and email verification gates.
 */
export const checkAndConsumeMessage = internalMutation({
  args: {
    ip: v.string(),
    conversation_id: v.string(),
    location: v.optional(v.string()),
    user_agent: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const knownIp = isKnownIp(args.ip);

    let ipGuard = knownIp
      ? await ctx.db
          .query("ip_guards")
          .withIndex("by_ip", (q) => q.eq("ip", args.ip))
          .first()
      : null;

    if (knownIp && !ipGuard) {
      const guardId = await ctx.db.insert("ip_guards", {
        ip: args.ip,
        location: args.location,
        user_agent: args.user_agent,
        message_count: 0,
        window_start: now,
        off_topic_strikes: 0,
        blocked: false,
        last_seen_at: now,
      });
      ipGuard = await ctx.db.get(guardId);
    } else if (ipGuard) {
      const ipMetaPatch: Record<string, unknown> = {};
      if (args.location && !ipGuard.location) ipMetaPatch.location = args.location;
      if (args.user_agent && !ipGuard.user_agent) ipMetaPatch.user_agent = args.user_agent;
      if (Object.keys(ipMetaPatch).length > 0) {
        await ctx.db.patch(ipGuard._id, ipMetaPatch);
      }
    }

    if (ipGuard?.blocked) {
      return {
        allowed: false,
        locked: true,
        blocked: true,
        requires_verification: false,
        strikes: ipGuard.off_topic_strikes,
        reason: ipGuard.block_reason || "ip_blocked",
        needs_geo: false,
      };
    }

    let lead = await ctx.db
      .query("leads")
      .withIndex("by_conversation_id", (q) =>
        q.eq("conversation_id", args.conversation_id)
      )
      .first();

    const resolvedLocation = args.location || ipGuard?.location;

    if (!lead) {
      const leadId = await ctx.db.insert("leads", {
        conversation_id: args.conversation_id,
        visitor_ip: knownIp ? args.ip : undefined,
        visitor_location: resolvedLocation,
        user_agent: args.user_agent,
        off_topic_strikes: 0,
        user_message_count: 0,
        locked: false,
        qualified: false,
        escalate: false,
        status: "open",
        full_transcript: [],
        created_at: now,
      });
      lead = await ctx.db.get(leadId);
    } else {
      const leadPatch: Record<string, unknown> = {};
      if (knownIp && !lead.visitor_ip) leadPatch.visitor_ip = args.ip;
      if (resolvedLocation && !lead.visitor_location) leadPatch.visitor_location = resolvedLocation;
      if (args.user_agent && !lead.user_agent) leadPatch.user_agent = args.user_agent;
      if (Object.keys(leadPatch).length > 0) {
        await ctx.db.patch(lead._id, leadPatch);
      }
    }

    if (lead?.locked) {
      return {
        allowed: false,
        locked: true,
        blocked: false,
        requires_verification: false,
        strikes: lead.off_topic_strikes ?? 0,
        reason: lead.lock_reason || "conversation_locked",
        needs_geo: false,
      };
    }

    // Reset rolling IP window if expired (unless blocked, already checked above)
    let ipWindowCount = ipGuard?.message_count ?? 0;
    let ipWindowStart = ipGuard?.window_start ?? now;
    let ipStrikes = ipGuard?.off_topic_strikes ?? 0;
    if (ipGuard && now - ipGuard.window_start > IP_WINDOW_MS) {
      ipWindowCount = 0;
      ipWindowStart = now;
      ipStrikes = 0;
    }

    const currentConvCount = lead?.user_message_count ?? 0;
    const nextConvCount = currentConvCount + 1;
    const nextIpCount = ipWindowCount + 1;
    const isVerified = Boolean(lead?.verified_email || ipGuard?.verified_email);

    // Hard cap even after email verification
    if (nextConvCount > MAX_VERIFIED_MESSAGES_PER_CONVERSATION) {
      if (lead) {
        await ctx.db.patch(lead._id, {
          locked: true,
          lock_reason: "max_messages_reached",
        });
      }
      return {
        allowed: false,
        locked: true,
        blocked: false,
        requires_verification: false,
        strikes: Math.max(lead?.off_topic_strikes ?? 0, ipStrikes),
        reason: "max_messages_reached",
        needs_geo: false,
      };
    }

    // Gate behind email verification if unverified visitor sends too many messages
    if (
      !isVerified &&
      (nextConvCount > FREE_MESSAGES_PER_CONVERSATION ||
        (knownIp && nextIpCount > FREE_MESSAGES_PER_IP_WINDOW))
    ) {
      return {
        allowed: false,
        locked: false,
        blocked: false,
        requires_verification: true,
        strikes: Math.max(lead?.off_topic_strikes ?? 0, ipStrikes),
        reason: "too_many_messages",
        needs_geo: knownIp && !resolvedLocation,
      };
    }

    // Consume message quota
    if (lead) {
      await ctx.db.patch(lead._id, {
        user_message_count: nextConvCount,
      });
    }

    if (ipGuard) {
      await ctx.db.patch(ipGuard._id, {
        message_count: nextIpCount,
        window_start: ipWindowStart,
        off_topic_strikes: ipStrikes,
        last_seen_at: now,
      });
    }

    return {
      allowed: true,
      locked: false,
      blocked: false,
      requires_verification: false,
      strikes: Math.max(lead?.off_topic_strikes ?? 0, ipStrikes),
      user_message_count: nextConvCount,
      verified_email: lead?.verified_email || ipGuard?.verified_email || null,
      has_valid_email: Boolean(
        lead?.contact_email || lead?.verified_email || ipGuard?.verified_email
      ),
      needs_geo: knownIp && !resolvedLocation,
    };
  },
});

/**
 * Store resolved IP geolocation metadata on both the IP guard and active lead.
 */
export const setVisitorGeo = internalMutation({
  args: {
    ip: v.string(),
    conversation_id: v.string(),
    location: v.string(),
    isp: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (!isKnownIp(args.ip)) return;

    const ipGuard = await ctx.db
      .query("ip_guards")
      .withIndex("by_ip", (q) => q.eq("ip", args.ip))
      .first();

    if (ipGuard) {
      await ctx.db.patch(ipGuard._id, {
        location: args.location,
        ...(args.isp && { isp: args.isp }),
      });
    }

    const lead = await ctx.db
      .query("leads")
      .withIndex("by_conversation_id", (q) =>
        q.eq("conversation_id", args.conversation_id)
      )
      .first();

    if (lead && !lead.visitor_location) {
      await ctx.db.patch(lead._id, { visitor_location: args.location });
    }
  },
});

/**
 * Record an off-topic / time-wasting strike on both the conversation and IP guard.
 * Locks the conversation and blocks the IP on the 3rd strike.
 */
export const recordOffTopicStrike = internalMutation({
  args: {
    ip: v.string(),
    conversation_id: v.string(),
    reason: v.optional(v.string()),
    immediate_lock: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const knownIp = isKnownIp(args.ip);

    const lead = await ctx.db
      .query("leads")
      .withIndex("by_conversation_id", (q) =>
        q.eq("conversation_id", args.conversation_id)
      )
      .first();

    const ipGuard = knownIp
      ? await ctx.db
          .query("ip_guards")
          .withIndex("by_ip", (q) => q.eq("ip", args.ip))
          .first()
      : null;

    const nextLeadStrikes = args.immediate_lock
      ? MAX_OFF_TOPIC_STRIKES
      : (lead?.off_topic_strikes ?? 0) + 1;
    const nextIpStrikes = args.immediate_lock
      ? MAX_OFF_TOPIC_STRIKES
      : (ipGuard?.off_topic_strikes ?? 0) + 1;
    const effectiveStrikes = Math.max(nextLeadStrikes, nextIpStrikes);
    const shouldLock = Boolean(args.immediate_lock) || effectiveStrikes >= MAX_OFF_TOPIC_STRIKES;

    if (lead) {
      await ctx.db.patch(lead._id, {
        off_topic_strikes: nextLeadStrikes,
        ...(shouldLock && {
          locked: true,
          lock_reason: args.reason || "off_topic_limit",
        }),
      });
    }

    if (ipGuard) {
      await ctx.db.patch(ipGuard._id, {
        off_topic_strikes: nextIpStrikes,
        last_seen_at: now,
        ...(shouldLock && {
          blocked: true,
          blocked_at: now,
          block_reason: args.reason || "off_topic_limit",
        }),
      });
    }

    return {
      strikes: effectiveStrikes,
      locked: shouldLock,
      blocked: shouldLock && knownIp,
    };
  },
});

/**
 * Create and store a 6-digit email verification OTP for this conversation/IP.
 */
export const createEmailOtp = internalMutation({
  args: {
    ip: v.string(),
    conversation_id: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const normalizedEmail = args.email.trim().toLowerCase();
    const knownIp = isKnownIp(args.ip);

    if (knownIp) {
      const ipGuard = await ctx.db
        .query("ip_guards")
        .withIndex("by_ip", (q) => q.eq("ip", args.ip))
        .first();
      if (ipGuard?.blocked) {
        return { ok: false, error: "blocked" as const };
      }

      const oneHourAgo = now - 60 * 60 * 1000;
      const recentForIp = await ctx.db
        .query("email_verifications")
        .withIndex("by_ip_and_created_at", (q) =>
          q.eq("ip", args.ip).gte("created_at", oneHourAgo)
        )
        .take(MAX_OTP_REQUESTS_PER_IP_HOUR + 1);

      if (recentForIp.length >= MAX_OTP_REQUESTS_PER_IP_HOUR) {
        return { ok: false, error: "ip_otp_rate_limited" as const };
      }
    }

    const latestForConv = await ctx.db
      .query("email_verifications")
      .withIndex("by_conversation_id", (q) =>
        q.eq("conversation_id", args.conversation_id)
      )
      .order("desc")
      .first();

    if (latestForConv && now - latestForConv.created_at < OTP_RESEND_COOLDOWN_MS) {
      const waitSeconds = Math.ceil(
        (OTP_RESEND_COOLDOWN_MS - (now - latestForConv.created_at)) / 1000
      );
      return {
        ok: false,
        error: "cooldown" as const,
        wait_seconds: waitSeconds,
      };
    }

    // Cryptographically random 6-digit code
    const randomBytes = new Uint32Array(1);
    crypto.getRandomValues(randomBytes);
    const code = String(100000 + (randomBytes[0] % 900000));
    const codeHash = await sha256(`${args.conversation_id}:${normalizedEmail}:${code}`);

    await ctx.db.insert("email_verifications", {
      ip: args.ip,
      conversation_id: args.conversation_id,
      email: normalizedEmail,
      code_hash: codeHash,
      expires_at: now + OTP_TTL_MS,
      attempts: 0,
      verified: false,
      created_at: now,
    });

    return {
      ok: true,
      code,
      email: normalizedEmail,
    };
  },
});

/**
 * Verify a 6-digit OTP code and mark both the lead and IP as email-verified.
 */
export const verifyEmailOtp = internalMutation({
  args: {
    ip: v.string(),
    conversation_id: v.string(),
    email: v.string(),
    code: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const normalizedEmail = args.email.trim().toLowerCase();
    const cleanedCode = args.code.trim();

    const record = await ctx.db
      .query("email_verifications")
      .withIndex("by_conversation_id", (q) =>
        q.eq("conversation_id", args.conversation_id)
      )
      .order("desc")
      .first();

    if (!record || record.email !== normalizedEmail) {
      return { ok: false, error: "No verification code found for this email." };
    }

    if (record.verified) {
      return { ok: true, email: normalizedEmail };
    }

    if (now > record.expires_at) {
      return { ok: false, error: "Code expired. Please request a new code." };
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      return { ok: false, error: "Too many failed attempts. Request a new code." };
    }

    const expectedHash = await sha256(
      `${args.conversation_id}:${normalizedEmail}:${cleanedCode}`
    );

    if (record.code_hash !== expectedHash) {
      await ctx.db.patch(record._id, { attempts: record.attempts + 1 });
      return { ok: false, error: "Invalid code. Please check and try again." };
    }

    await ctx.db.patch(record._id, { verified: true });

    const lead = await ctx.db
      .query("leads")
      .withIndex("by_conversation_id", (q) =>
        q.eq("conversation_id", args.conversation_id)
      )
      .first();

    if (lead) {
      await ctx.db.patch(lead._id, {
        verified_email: normalizedEmail,
        ...(!lead.contact_email && { contact_email: normalizedEmail }),
      });
    }

    if (isKnownIp(args.ip)) {
      const ipGuard = await ctx.db
        .query("ip_guards")
        .withIndex("by_ip", (q) => q.eq("ip", args.ip))
        .first();
      if (ipGuard) {
        await ctx.db.patch(ipGuard._id, {
          verified_email: normalizedEmail,
          last_seen_at: now,
        });
      } else {
        await ctx.db.insert("ip_guards", {
          ip: args.ip,
          message_count: 0,
          window_start: now,
          off_topic_strikes: 0,
          blocked: false,
          verified_email: normalizedEmail,
          last_seen_at: now,
        });
      }
    }

    return { ok: true, email: normalizedEmail };
  },
});

async function unbanIpInDb(ctx: MutationCtx, rawIp: string) {
  const ip = rawIp.trim();
  const now = Date.now();
  if (!ip) {
    return { ok: false, error: "IP address is required." };
  }

  const ipGuard = await ctx.db
    .query("ip_guards")
    .withIndex("by_ip", (q) => q.eq("ip", ip))
    .first();

  if (ipGuard) {
    await ctx.db.patch(ipGuard._id, {
      blocked: false,
      off_topic_strikes: 0,
      message_count: 0,
      window_start: now,
      blocked_at: undefined,
      block_reason: undefined,
      last_seen_at: now,
    });
  }

  const leadsForIp = await ctx.db
    .query("leads")
    .withIndex("by_visitor_ip", (q) => q.eq("visitor_ip", ip))
    .take(100);

  let unlockedLeads = 0;
  for (const lead of leadsForIp) {
    if (lead.locked || (lead.off_topic_strikes ?? 0) > 0) {
      await ctx.db.patch(lead._id, {
        locked: false,
        off_topic_strikes: 0,
        lock_reason: undefined,
      });
      unlockedLeads++;
    }
  }

  return {
    ok: true,
    ip,
    found_ip_guard: Boolean(ipGuard),
    unlocked_leads: unlockedLeads,
  };
}

/**
 * List currently blocked IPs (for Convex Dashboard / CLI inspection).
 */
export const listBlockedIps = internalQuery({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("ip_guards")
      .withIndex("by_blocked", (q) => q.eq("blocked", true))
      .take(100);
  },
});

/**
 * Public admin query to display banned IPs on the /admin panel.
 */
export const getBlockedIps = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("ip_guards")
      .withIndex("by_blocked", (q) => q.eq("blocked", true))
      .order("desc")
      .take(100);
    return rows.map((row) => ({
      _id: row._id,
      ip: row.ip,
      location: row.location || null,
      isp: row.isp || null,
      off_topic_strikes: row.off_topic_strikes,
      block_reason: row.block_reason || "off_topic_limit",
      blocked_at: row.blocked_at || row.last_seen_at,
    }));
  },
});

/**
 * Unban an IP address and unlock its chat sessions directly from Convex Dashboard or CLI:
 * npx convex run guards:unbanIp '{"ip":"1.2.3.4"}' --prod
 */
export const unbanIp = internalMutation({
  args: {
    ip: v.string(),
  },
  handler: async (ctx, args) => {
    return await unbanIpInDb(ctx, args.ip);
  },
});

/**
 * Authenticated admin mutation to unban an IP from /admin.
 */
export const adminUnbanIp = mutation({
  args: {
    adminEmail: v.string(),
    adminPassword: v.string(),
    ip: v.string(),
  },
  handler: async (ctx, args) => {
    const admin = await ctx.db
      .query("admins")
      .withIndex("by_email", (q) => q.eq("email", args.adminEmail.trim()))
      .first();

    if (!admin) {
      return { ok: false, error: "Unauthorized." };
    }

    const hashed = await sha256(args.adminPassword);
    if (admin.password !== hashed) {
      return { ok: false, error: "Invalid admin password." };
    }

    return await unbanIpInDb(ctx, args.ip);
  },
});
