import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  leads: defineTable({
    conversation_id: v.string(), // Links to the anonymous session/chat instance
    service_type: v.optional(v.union(
      v.literal("website"),
      v.literal("ecommerce"),
      v.literal("crm"),
      v.literal("other")
    )),
    scope_notes: v.optional(v.string()), // Open-text summary of requirements
    budget_range: v.optional(v.string()), // E.g., "$5k-$10k"
    timeline: v.optional(v.string()), // E.g., "ASAP", "Next quarter"
    
    // Contact Info
    contact_name: v.optional(v.string()),
    contact_email: v.optional(v.string()),
    contact_phone: v.optional(v.string()),

    // Status Tracking
    qualified: v.boolean(), // True if we have enough info to consider it a lead
    escalate: v.boolean(), // True if they need a human NOW or asked for pricing
    status: v.union(v.literal("open"), v.literal("completed")), // Open while chatting, completed when done

    // Security & Anti-Abuse Tracking
    visitor_ip: v.optional(v.string()),
    visitor_location: v.optional(v.string()),
    user_agent: v.optional(v.string()),
    off_topic_strikes: v.optional(v.number()),
    user_message_count: v.optional(v.number()),
    locked: v.optional(v.boolean()),
    lock_reason: v.optional(v.string()),
    verified_email: v.optional(v.string()),
    
    // Raw Chat Data
    full_transcript: v.array(v.object({
      role: v.union(v.literal("user"), v.literal("assistant")),
      content: v.string(),
    })),
    
    created_at: v.number(),
  })
    .index("by_conversation_id", ["conversation_id"])
    .index("by_status", ["status"])
    .index("by_created_at", ["created_at"])
    .index("by_visitor_ip", ["visitor_ip"]),

  ip_guards: defineTable({
    ip: v.string(),
    location: v.optional(v.string()),
    isp: v.optional(v.string()),
    user_agent: v.optional(v.string()),
    message_count: v.number(),
    window_start: v.number(),
    off_topic_strikes: v.number(),
    blocked: v.boolean(),
    blocked_at: v.optional(v.number()),
    block_reason: v.optional(v.string()),
    verified_email: v.optional(v.string()),
    last_seen_at: v.number(),
  })
    .index("by_ip", ["ip"])
    .index("by_blocked", ["blocked"]),

  email_verifications: defineTable({
    ip: v.string(),
    conversation_id: v.string(),
    email: v.string(),
    code_hash: v.string(),
    expires_at: v.number(),
    attempts: v.number(),
    verified: v.boolean(),
    created_at: v.number(),
  })
    .index("by_conversation_id", ["conversation_id"])
    .index("by_ip_and_created_at", ["ip", "created_at"]),

  admins: defineTable({
    email: v.string(),
    password: v.string(), // SHA-256 hashed password
  }).index("by_email", ["email"]),
});
