"use node";

import { action } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { v } from "convex/values";
import { validateRealEmail } from "./emailValidation";

/**
 * Action to handle manual fallback form submissions when the AI is down or rate-limited.
 * Validates email domain/MX and checks lock status before saving or emailing.
 */
export const submitFallbackLead = action({
  args: {
    conversation_id: v.string(),
    name: v.string(),
    email: v.string(),
    service_type: v.string(),
    notes: v.string(),
  },
  handler: async (ctx, args): Promise<{ success: boolean; error?: string }> => {
    try {
      const existingLead = await ctx.runQuery(api.leads.getByConversationId, {
        conversation_id: args.conversation_id,
      });

      if (existingLead?.locked) {
        return {
          success: false,
          error: "This session has been closed.",
        };
      }

      const emailCheck = await validateRealEmail(args.email);
      if (!emailCheck.valid) {
        return {
          success: false,
          error: emailCheck.reason || "Please enter a real email address.",
        };
      }

      await ctx.runMutation(internal.leads.createLead, {
        conversation_id: args.conversation_id,
      });

      const serviceType = ["website", "ecommerce", "crm", "other"].includes(args.service_type)
        ? (args.service_type as "website" | "ecommerce" | "crm" | "other")
        : "other";

      await ctx.runMutation(internal.leads.updateLeadFields, {
        conversation_id: args.conversation_id,
        contact_name: args.name.trim(),
        contact_email: emailCheck.email,
        service_type: serviceType,
        scope_notes: args.notes.trim(),
        qualified: true,
        status: "completed",
        escalate: true,
      });

      await ctx.runAction(internal.email.sendLeadNotification, {
        conversation_id: args.conversation_id,
        contact_name: args.name.trim(),
        contact_email: emailCheck.email,
        service_type: serviceType,
        scope_notes: args.notes.trim(),
        visitor_ip: existingLead?.visitor_ip,
        visitor_location: existingLead?.visitor_location,
        escalate: true,
        qualified: true,
        transcript_summary:
          "Lead submitted via the manual fallback form (Chatbot was rate-limited or encountered an error).",
      });

      return { success: true };
    } catch (error: any) {
      console.error("Failed to submit fallback lead:", error);
      return { success: false, error: error.message || "Unknown error" };
    }
  },
});
