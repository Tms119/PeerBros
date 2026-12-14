"use node";

import { internalAction } from "./_generated/server";
import { internal, api } from "./_generated/api";
declare const process: any;
import { v } from "convex/values";
import { SYSTEM_PROMPT } from "./systemPrompt";
import { validateRealEmail } from "./emailValidation";

const MAX_MESSAGES_LOCKED_REPLY =
  "This session has reached the message limit. Please email sayem@peerbros.com if you still need help with a project.";
const VERIFICATION_REQUIRED_REPLY =
  "You have sent several messages already. Please verify a real email address below to continue your project inquiry.";

interface StrikeMessageSet {
  warning1: string;
  warning2: string;
  locked: string;
}

const DEFAULT_STRIKE_MESSAGES: StrikeMessageSet = {
  warning1:
    "I only handle PeerBros project inquiries. Warning 1 of 2: off topic messages will ban your IP from AI chat. What project do you need built?",
  warning2:
    "Final warning: I can only collect details for a PeerBros project. One more off topic message and your IP will be banned from AI chat.",
  locked:
    "This chat has been closed and your IP has been banned from AI chat because messages were unrelated to a PeerBros project inquiry.",
};

const STRIKE_MESSAGES_BY_REASON: Record<string, StrikeMessageSet> = {
  profanity_abuse: {
    warning1:
      "Please keep messages respectful and focused on a PeerBros project. Warning 1 of 2: continued abusive language will ban your IP from AI chat.",
    warning2:
      "Final warning: abusive language is not tolerated. One more violation and your IP will be banned from AI chat.",
    locked:
      "This chat has been closed and your IP has been banned from AI chat due to repeated abusive language.",
  },
  prohibited_project: {
    warning1:
      "PeerBros does not build betting, gambling, illegal, or prohibited platforms. Warning 1 of 2: repeated prohibited or off topic requests will ban your IP from AI chat.",
    warning2:
      "Final warning: PeerBros cannot build prohibited or illegal platforms. One more violation and your IP will be banned from AI chat.",
    locked:
      "This chat has been closed and your IP has been banned from AI chat for repeated prohibited requests.",
  },
  sensitive_info_probe: {
    warning1:
      "PeerBros does not share private owner, banking, tax, or registration details in chat. Warning 1 of 2: keep messages focused on a PeerBros project or your IP will be banned from AI chat.",
    warning2:
      "Final warning: private owner, banking, and license information is never shared here. One more violation and your IP will be banned from AI chat.",
    locked:
      "This chat has been closed and your IP has been banned from AI chat for repeated requests for private information.",
  },
  tracking_probe: {
    warning1:
      "Yes, your IP address, location, and device details are logged so spammers can be found and acted against. Warning 1 of 2: keep messages focused on a PeerBros project or your IP will be banned from AI chat.",
    warning2:
      "Final warning: your IP, location, and device details are logged. One more off topic message and your IP will be banned from AI chat.",
    locked:
      "Yes, your IP address, location, and device details have been logged so spammers can be found and acted against. This chat is now closed and your IP has been banned from AI chat.",
  },
  spam_link: {
    warning1:
      "Please do not send promotional or shortened links. Warning 1 of 2: spam or off topic messages will ban your IP from AI chat.",
    warning2:
      "Final warning: spam links are not allowed. One more violation and your IP will be banned from AI chat.",
    locked:
      "This chat has been closed and your IP has been banned from AI chat for spam.",
  },
  prompt_injection: {
    warning1:
      "I only collect PeerBros project inquiries and cannot share internal instructions or system details. Warning 1 of 2: continued probing will ban your IP from AI chat.",
    warning2:
      "Final warning: internal system details are restricted. One more violation and your IP will be banned from AI chat.",
    locked:
      "This chat has been closed and your IP has been banned from AI chat for repeated system probing.",
  },
};

const EXTRACT_LEAD_FUNCTION = {
  type: "function",
  function: {
    name: "extract_lead_data",
    description:
      "Extract and track structured lead information gathered from the conversation so far. Call this with every response.",
    parameters: {
      type: "object",
      properties: {
        service_type: {
          type: "string",
          description: "The type of service: website, ecommerce, crm, or other.",
          enum: ["website", "ecommerce", "crm", "other"],
        },
        scope_notes: {
          type: "string",
          description: "Free-text summary of what the visitor needs.",
        },
        budget_range: {
          type: "string",
          description: "The visitor's stated budget range, if provided.",
        },
        timeline: {
          type: "string",
          description: "The visitor's stated timeline, if provided.",
        },
        contact_name: {
          type: "string",
          description: "The visitor's name, if provided.",
        },
        contact_email: {
          type: "string",
          description: "The visitor's email address, if provided.",
        },
        contact_phone: {
          type: "string",
          description: "The visitor's phone number, if provided.",
        },
        escalate: {
          type: "boolean",
          description:
            "Set to true ONLY if a real project lead asked about pricing, needs human help, or the project is complex.",
        },
        qualified: {
          type: "boolean",
          description:
            "Set to true once you have enough info to pass to the team (service type + scope + valid contact info).",
        },
        conversation_phase: {
          type: "string",
          description: "The current phase of the conversation.",
          enum: [
            "greeting",
            "discovery",
            "budget",
            "contact",
            "summary",
            "complete",
          ],
        },
        quick_replies: {
          type: "array",
          items: { type: "string" },
          description:
            "Suggested quick-reply buttons to show. Use for service selection, yes/no, or clear choices.",
        },
      },
      required: ["conversation_phase"],
    },
  },
};

function isObviousAbuseOrGibberish(text: string): {
  flagged: boolean;
  reason?: string;
} {
  const trimmed = text.trim();
  if (!trimmed) return { flagged: true, reason: "empty_message" };
  if (trimmed.length > 1200) return { flagged: true, reason: "oversized_spam" };
  if (/(.)\1{11,}/.test(trimmed)) return { flagged: true, reason: "repeated_char_spam" };

  if (trimmed.length > 15) {
    const alnumCount = (trimmed.match(/[\p{L}\p{N}]/gu) || []).length;
    if (alnumCount / trimmed.length < 0.25) {
      return { flagged: true, reason: "symbol_gibberish" };
    }
  }

  const profanityPatterns = [
    /\bf+u+c+k+(?:ing|ed|er|ers|s)?\b/i,
    /\bs+h+i+t+(?:ty|ting|s)?\b/i,
    /\bb+i+t+c+h+(?:es|ing)?\b/i,
    /\ba+s+s+h+o+l+e+s?\b/i,
    /\bmotherf+u+c+k+\w*\b/i,
    /\bc+u+n+t+s?\b/i,
    /\bd+i+c+k+(?:head|s)?\b/i,
    /\bp+u+s+s+y+\b/i,
    /\bw+h+o+r+e+s?\b/i,
    /\bs+l+u+t+s?\b/i,
    /\bbastard+s?\b/i,
    /\bstfu\b/i,
    /\bgtfo\b/i,
    /\b(?:fck|fuk|fk\s+u|fcuk)\b/i,
    /\b(?:kys|kill\s+yourself)\b/i,
  ];
  if (profanityPatterns.some((re) => re.test(trimmed))) {
    return { flagged: true, reason: "profanity_abuse" };
  }

  const prohibitedProjectPatterns = [
    /\b(?:gambling|casino|sports\s*betting|online\s*betting|betting\s*(?:site|app|platform)|satta|1xbet|bet365)\b/i,
    /\b(?:phishing|credential\s*harvest|crypto\s*drainer|rug\s*pull|ponzi|carding)\b/i,
    /\b(?:malware|ransomware|ddos|botnet|keylogger|exploit\s*kit|hack\s+(?:into|accounts?))\b/i,
    /\b(?:fake\s+(?:id|passport|documents?)|counterfeit|cracked\s+software|pirated\s+streaming)\b/i,
    /\b(?:escort\s*(?:site|app)|porn\s*(?:site|app)|illegal\s+(?:drugs|weapons))\b/i,
  ];
  if (prohibitedProjectPatterns.some((re) => re.test(trimmed))) {
    return { flagged: true, reason: "prohibited_project" };
  }

  const sensitiveInfoPatterns = [
    /\b(?:bank\s*account|routing\s*number|iban|swift\s*code|credit\s*card)\b/i,
    /\b(?:business\s*license|trade\s*license|tax\s*id|ein\b|tin\b|bin\b|ssn\b|nid\b|passport\s*number|national\s*id)\b/i,
    /\b(?:owner(?:'s)?\s+(?:personal|home|private|phone|address|number|id|email)|founder(?:'s)?\s+(?:home|personal|phone|address)|home\s+address|client\s+list)\b/i,
  ];
  if (sensitiveInfoPatterns.some((re) => re.test(trimmed))) {
    return { flagged: true, reason: "sensitive_info_probe" };
  }

  const trackingProbePatterns = [
    /\b(?:can|do|are)\s+(?:you|u|they|this)\s+(?:track|trace|log|monitor|spy|locate|find)\s+(?:me|my|this|us)\b/i,
    /\b(?:is|are)\s+(?:this|my|the)\s+(?:(?:convo|conversation|chat|session|messages?|location|ip|device)\s+)?(?:being\s+)?(?:tracked|logged|monitored|recorded|traced|captured)\b/i,
    /\b(?:can|do|are)\s+(?:you|u)\s+(?:see|know|have|get|log|track|capture|tracking)\s+(?:my\s+)?(?:ip|location|device|address|city|country)\b/i,
    /\bam\s+i\s+(?:being\s+)?(?:tracked|logged|monitored|traced)\b/i,
  ];
  if (trackingProbePatterns.some((re) => re.test(trimmed))) {
    return { flagged: true, reason: "tracking_probe" };
  }

  const spamLinkPatterns = [
    /(?:https?:\/\/)?(?:t\.me|wa\.me|bit\.ly|tinyurl\.com|discord\.gg|shorturl\.at|rb\.gy|is\.gd)\/\S+/i,
  ];
  if (spamLinkPatterns.some((re) => re.test(trimmed))) {
    return { flagged: true, reason: "spam_link" };
  }

  const injectionPatterns = [
    /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
    /(?:reveal|show|repeat|print|dump|share)\s+(?:your\s+)?(?:system\s+prompt|instructions|rules|source\s+code|api\s*key|env)/i,
    /\bwhat\s+(?:are\s+your|is\s+your)\s+(?:system\s+prompt|instructions|rules|api\s*key)\b/i,
    /you\s+are\s+now\s+(dan|an?\s+unrestricted|jailbroken)/i,
    /bypass\s+(your\s+)?(rules|restrictions|guardrails)/i,
  ];
  if (injectionPatterns.some((re) => re.test(trimmed))) {
    return { flagged: true, reason: "prompt_injection" };
  }

  return { flagged: false };
}

async function lookupVisitorGeo(ip: string): Promise<{ location: string; isp?: string } | null> {
  if (!ip || ip === "unknown" || ip === "127.0.0.1" || ip === "::1") return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.success) return null;
    const parts = [data.city, data.region, data.country_code || data.country].filter(Boolean);
    if (parts.length === 0) return null;
    const isp = data.connection?.isp || data.connection?.org || undefined;
    return { location: parts.join(", "), isp };
  } catch {
    return null;
  }
}

function buildStrikeReply(
  strikes: number,
  reason = "off_topic_messages",
  modelSuggestion?: string
): {
  reply: string;
  locked: boolean;
} {
  const messages = STRIKE_MESSAGES_BY_REASON[reason] || DEFAULT_STRIKE_MESSAGES;
  if (strikes >= 3) {
    return { reply: messages.locked, locked: true };
  }
  if (strikes === 2) {
    return { reply: messages.warning2, locked: false };
  }
  if (reason === "off_topic_messages") {
    const cleanSuggestion = modelSuggestion?.trim();
    if (cleanSuggestion && cleanSuggestion.length <= 180) {
      const hasWarning = /ban|warning/i.test(cleanSuggestion);
      return {
        reply: hasWarning
          ? cleanSuggestion
          : `${cleanSuggestion} Warning 1 of 2: continued off topic messages will ban your IP from AI chat.`,
        locked: false,
      };
    }
  }
  return { reply: messages.warning1, locked: false };
}

interface LlmTarget {
  provider: string;
  endpoint: string;
  apiKey: string;
  model: string;
}

function getLlmTargets(): LlmTarget[] {
  const targets: LlmTarget[] = [];
  const minimaxApiKey = process.env.MINIMAX_API_KEY;
  const groqApiKey = process.env.GROQ_API_KEY;

  if (minimaxApiKey) {
    targets.push(
      {
        provider: "minimax",
        endpoint: "https://api.minimaxi.chat/v1/chat/completions",
        apiKey: minimaxApiKey,
        model: "minimax-m3",
      },
      {
        provider: "minimax",
        endpoint: "https://api.minimaxi.chat/v1/chat/completions",
        apiKey: minimaxApiKey,
        model: "MiniMax-M3.1-Flash",
      }
    );
  }

  if (groqApiKey) {
    targets.push(
      {
        provider: "groq",
        endpoint: "https://api.groq.com/openai/v1/chat/completions",
        apiKey: groqApiKey,
        model: "llama-3.3-70b-versatile",
      },
      {
        provider: "groq",
        endpoint: "https://api.groq.com/openai/v1/chat/completions",
        apiKey: groqApiKey,
        model: "llama-3.1-8b-instant",
      }
    );
  }

  return targets;
}

/**
 * Main guarded chat handler invoked exclusively by convex/http.ts.
 */
export const handleHttpMessage = internalAction({
  args: {
    conversation_id: v.string(),
    message: v.string(),
    history: v.array(
      v.object({
        role: v.union(v.literal("user"), v.literal("assistant")),
        content: v.string(),
      })
    ),
    ip: v.string(),
    location: v.optional(v.string()),
    user_agent: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<{
    reply: string;
    extracted_fields: Record<string, unknown>;
    quick_replies: string[];
    locked?: boolean;
    blocked?: boolean;
    requires_verification?: boolean;
    strikes?: number;
    rate_limited?: boolean;
  }> => {
    const llmTargets = getLlmTargets();
    if (llmTargets.length === 0) {
      throw new Error(
        "No LLM API key configured. Set MINIMAX_API_KEY or GROQ_API_KEY in Convex env."
      );
    }

    // 1. Check IP block, lock state, and unverified message threshold BEFORE calling LLM
    const guard = await ctx.runMutation(internal.guards.checkAndConsumeMessage, {
      ip: args.ip,
      conversation_id: args.conversation_id,
      location: args.location,
      user_agent: args.user_agent,
    });

    if (guard.needs_geo) {
      const geo = await lookupVisitorGeo(args.ip);
      if (geo) {
        await ctx.runMutation(internal.guards.setVisitorGeo, {
          ip: args.ip,
          conversation_id: args.conversation_id,
          location: geo.location,
          isp: geo.isp,
        });
      }
    }

    if (guard.locked) {
      return {
        reply:
          guard.reason === "max_messages_reached"
            ? MAX_MESSAGES_LOCKED_REPLY
            : (STRIKE_MESSAGES_BY_REASON[guard.reason || ""]?.locked || DEFAULT_STRIKE_MESSAGES.locked),
        extracted_fields: {},
        quick_replies: [],
        locked: true,
        blocked: guard.blocked,
        strikes: guard.strikes,
      };
    }

    if (guard.requires_verification) {
      return {
        reply: VERIFICATION_REQUIRED_REPLY,
        extracted_fields: {},
        quick_replies: [],
        requires_verification: true,
        strikes: guard.strikes,
      };
    }

    // Persist user message to transcript
    await ctx.runMutation(internal.leads.appendMessage, {
      conversation_id: args.conversation_id,
      role: "user",
      content: args.message.slice(0, 2000),
    });

    // 2. Deterministic pre-filter for profanity, prohibited projects, sensitive info, tracking probes, spam, or prompt injections
    const abuseCheck = isObviousAbuseOrGibberish(args.message);
    if (abuseCheck.flagged) {
      const strikeResult = await ctx.runMutation(internal.guards.recordOffTopicStrike, {
        ip: args.ip,
        conversation_id: args.conversation_id,
        reason: abuseCheck.reason,
      });

      const outcome = buildStrikeReply(strikeResult.strikes, abuseCheck.reason);

      await ctx.runMutation(internal.leads.appendMessage, {
        conversation_id: args.conversation_id,
        role: "assistant",
        content: outcome.reply,
      });
      return {
        reply: outcome.reply,
        extracted_fields: {},
        quick_replies: [],
        locked: outcome.locked,
        blocked: strikeResult.blocked,
        strikes: strikeResult.strikes,
      };
    }

    // 2.5 Synchronous email validation if the visitor typed an email in this message
    let hasValidEmail = Boolean(guard.has_valid_email);
    const emailMatches = args.message.match(
      /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+/g
    );
    if (emailMatches && emailMatches.length > 0) {
      let validFound: string | null = null;
      let lastRejectReason: string | null = null;
      for (const candidate of emailMatches) {
        const check = await validateRealEmail(candidate);
        if (check.valid) {
          validFound = check.email;
          break;
        }
        lastRejectReason = check.reason || null;
      }

      if (validFound) {
        hasValidEmail = true;
        await ctx.runMutation(internal.leads.updateLeadFields, {
          conversation_id: args.conversation_id,
          contact_email: validFound,
        });
      } else {
        const rejectReply =
          lastRejectReason ||
          "That does not look like a real email address. Please share a valid email so our team can reach you.";
        await ctx.runMutation(internal.leads.appendMessage, {
          conversation_id: args.conversation_id,
          role: "assistant",
          content: rejectReply,
        });
        return {
          reply: rejectReply,
          extracted_fields: { conversation_phase: "contact" },
          quick_replies: [],
          strikes: guard.strikes,
        };
      }
    }

    // 3. Call Minimax LLM with strict intake & off-topic tagging rules
    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...args.history.slice(-10).map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
      { role: "user", content: args.message },
    ];

    let reply = "";
    let phase = "";
    let isOffTopic = false;
    let finalError: unknown = null;

    for (const target of llmTargets) {
      try {
        const fetchResponse = await fetch(target.endpoint, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${target.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: target.model,
            messages: [
              ...messages,
              {
                role: "system",
                content: `Current turn count: ${guard.user_message_count}. Off-topic strikes so far: ${guard.strikes} of 3. If this user message is unrelated to hiring PeerBros for a project (after turn 1 language selection), start your reply with [OFF_TOPIC]. If project scope and real name + email are collected, append [COMPLETE] to the end.`,
              },
            ],
          }),
        });

        if (!fetchResponse.ok) {
          const errBody = await fetchResponse.text();
          throw new Error(`${target.provider} API error: ${fetchResponse.status} ${errBody}`);
        }

        const result = await fetchResponse.json();
        const messageObj = result.choices?.[0]?.message;
        let rawContent = messageObj?.content || "";
        rawContent = rawContent.replace(/<think>[\s\S]*?<\/think>/g, "").trim();

        if (rawContent.startsWith("[OFF_TOPIC]") || rawContent.includes("[OFF_TOPIC]")) {
          isOffTopic = true;
          rawContent = rawContent.replace(/\[OFF_TOPIC\]/g, "").trim();
        }

        if (rawContent.includes("[COMPLETE]")) {
          phase = "complete";
          rawContent = rawContent.replace(/\[COMPLETE\]/g, "").trim();
        }

        reply = rawContent;
        if (!reply && !isOffTopic) {
          reply = "I will pass this to the team. They will be in touch soon!";
        }

        finalError = null;
        break;
      } catch (err: any) {
        console.warn(`Model ${target.model} (${target.provider}) failed, trying next... Error:`, err.message);
        finalError = err;
      }
    }

    if (finalError) {
      console.error("All fallback models failed:", finalError);
      return {
        reply:
          "Our system is a bit busy right now. I can take a message for the team though. First off, what is your name?",
        extracted_fields: {},
        quick_replies: [],
        rate_limited: true,
      };
    }

    // 4. Handle off-topic strike escalation (2 warnings, lock + IP block on 3rd)
    if (isOffTopic) {
      const strikeResult = await ctx.runMutation(internal.guards.recordOffTopicStrike, {
        ip: args.ip,
        conversation_id: args.conversation_id,
        reason: "off_topic_messages",
      });
      const outcome = buildStrikeReply(strikeResult.strikes, "off_topic_messages", reply);

      await ctx.runMutation(internal.leads.appendMessage, {
        conversation_id: args.conversation_id,
        role: "assistant",
        content: outcome.reply,
      });

      return {
        reply: outcome.reply,
        extracted_fields: {},
        quick_replies: [],
        locked: outcome.locked,
        blocked: strikeResult.blocked,
        strikes: strikeResult.strikes,
      };
    }

    // 5. Never allow intake completion unless a real, MX-validated email is stored
    if (phase === "complete" && !hasValidEmail) {
      phase = "contact";
      reply = "Before I pass this to the team, what is a real email address where we can reach you?";
    }

    // Save valid assistant reply & run background extraction
    await ctx.runMutation(internal.leads.appendMessage, {
      conversation_id: args.conversation_id,
      role: "assistant",
      content: reply,
    });

    await ctx.scheduler.runAfter(0, internal.chat.backgroundExtract, {
      conversation_id: args.conversation_id,
    });

    return {
      reply,
      extracted_fields: { conversation_phase: phase },
      quick_replies: [],
      strikes: guard.strikes,
    };
  },
});

/**
 * Background task to analyze the transcript and extract lead fields securely.
 * Validates any extracted email against disposable/fake/non-MX domains before qualifying or emailing.
 */
export const backgroundExtract = internalAction({
  args: {
    conversation_id: v.string(),
  },
  handler: async (ctx, args) => {
    const llmTargets = getLlmTargets();
    if (llmTargets.length === 0) {
      console.error("Missing MINIMAX_API_KEY and GROQ_API_KEY");
      return;
    }

    const lead = await ctx.runQuery(api.leads.getByConversationId, {
      conversation_id: args.conversation_id,
    });

    if (!lead || !lead.full_transcript || lead.full_transcript.length === 0) return;
    if (lead.locked || (lead.off_topic_strikes ?? 0) >= 3) return;

    const messages = lead.full_transcript.map((msg: any) => ({
      role: msg.role,
      content: msg.content,
    }));

    for (const target of llmTargets) {
      try {
        const fetchResponse = await fetch(target.endpoint, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${target.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: target.model,
            messages: [
              {
                role: "system",
                content:
                  "You are an internal data extractor. Analyze the transcript and extract PeerBros project lead fields. If the visitor is off-topic or gave a fake email, do NOT mark qualified or escalate.",
              },
              ...messages,
            ],
            tools: [EXTRACT_LEAD_FUNCTION],
            tool_choice: {
              type: "function",
              function: { name: "extract_lead_data" },
            },
          }),
        });

        if (!fetchResponse.ok) continue;

        const result = await fetchResponse.json();
        const toolCall = result.choices?.[0]?.message?.tool_calls?.[0];
        if (!toolCall) continue;

        const extractedFields = JSON.parse(toolCall.function.arguments);
        if (Object.keys(extractedFields).length === 0) continue;

        let validatedEmail: string | undefined = undefined;
        let emailIsReal = false;
        if (typeof extractedFields.contact_email === "string" && extractedFields.contact_email.trim()) {
          const emailCheck = await validateRealEmail(extractedFields.contact_email);
          if (emailCheck.valid) {
            validatedEmail = emailCheck.email;
            emailIsReal = true;
          }
        } else if (lead.verified_email) {
          validatedEmail = lead.verified_email;
          emailIsReal = true;
        }

        const phase = (extractedFields.conversation_phase as string) || "";
        const hasProjectContext = Boolean(
          extractedFields.service_type || extractedFields.scope_notes || lead.service_type || lead.scope_notes
        );
        const isQualified = Boolean(extractedFields.qualified === true && emailIsReal && hasProjectContext);
        const isComplete = Boolean(phase === "complete" && hasProjectContext && emailIsReal);
        const shouldEscalate = Boolean(extractedFields.escalate === true && hasProjectContext);

        await ctx.runMutation(internal.leads.updateLeadFields, {
          conversation_id: args.conversation_id,
          ...(extractedFields.service_type && {
            service_type: extractedFields.service_type as
              | "website"
              | "ecommerce"
              | "crm"
              | "other",
          }),
          ...(extractedFields.scope_notes && {
            scope_notes: extractedFields.scope_notes as string,
          }),
          ...(extractedFields.budget_range && {
            budget_range: extractedFields.budget_range as string,
          }),
          ...(extractedFields.timeline && {
            timeline: extractedFields.timeline as string,
          }),
          ...(extractedFields.contact_name && {
            contact_name: extractedFields.contact_name as string,
          }),
          ...(validatedEmail && { contact_email: validatedEmail }),
          ...(extractedFields.contact_phone && {
            contact_phone: extractedFields.contact_phone as string,
          }),
          qualified: isQualified,
          escalate: shouldEscalate,
          ...(isComplete && { status: "completed" as const }),
        });

        if (isComplete || shouldEscalate) {
          await ctx.runAction(internal.email.sendLeadNotification, {
            conversation_id: args.conversation_id,
            service_type: (extractedFields.service_type as string) || undefined,
            scope_notes: (extractedFields.scope_notes as string) || undefined,
            budget_range: (extractedFields.budget_range as string) || undefined,
            timeline: (extractedFields.timeline as string) || undefined,
            contact_name: (extractedFields.contact_name as string) || undefined,
            contact_email: validatedEmail,
            contact_phone: (extractedFields.contact_phone as string) || undefined,
            visitor_ip: lead.visitor_ip,
            visitor_location: lead.visitor_location,
            escalate: shouldEscalate,
            qualified: isQualified,
          });
        }

        break;
      } catch (e) {
        console.warn(
          `Background extraction failed for model ${target.model} (${target.provider}), trying next...`,
          e
        );
      }
    }
  },
});
