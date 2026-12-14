"use node";

import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { validateRealEmail } from "./emailValidation";
declare const process: any;

/**
 * Send email notification via Resend when a lead is completed or escalated.
 */
export const sendLeadNotification = internalAction({
  args: {
    conversation_id: v.string(),
    service_type: v.optional(v.string()),
    scope_notes: v.optional(v.string()),
    budget_range: v.optional(v.string()),
    timeline: v.optional(v.string()),
    contact_name: v.optional(v.string()),
    contact_email: v.optional(v.string()),
    contact_phone: v.optional(v.string()),
    visitor_ip: v.optional(v.string()),
    visitor_location: v.optional(v.string()),
    escalate: v.boolean(),
    qualified: v.boolean(),
    transcript_summary: v.optional(v.string()),
  },
  handler: async (_ctx, args) => {
    const resendApiKey = process.env.RESEND_API_KEY;

    if (!resendApiKey) {
      console.warn("RESEND_API_KEY not set — skipping email notification");
      console.log("Lead notification (would have emailed):", JSON.stringify(args, null, 2));
      return { sent: false, reason: "no_api_key" };
    }

    const isEscalation = args.escalate;
    const subject = isEscalation
      ? `🚨 Escalated Lead — ${args.contact_name || "Unknown"} (${args.service_type || "unspecified"})`
      : `✅ New Lead — ${args.contact_name || "Unknown"} (${args.service_type || "unspecified"})`;

    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #0a0a0a; border-radius: 12px; padding: 24px; color: #f3f4f6;">
          <h1 style="color: #c0a080; margin: 0 0 16px 0; font-size: 22px;">
            ${isEscalation ? "🚨 Escalated Lead" : "✅ New Lead Captured"}
          </h1>
          
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
            <tr>
              <td style="padding: 8px 0; color: #9ca3af; width: 140px;">Service Type</td>
              <td style="padding: 8px 0; color: #f3f4f6; font-weight: 500;">${args.service_type || "—"}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #9ca3af;">Scope</td>
              <td style="padding: 8px 0; color: #f3f4f6;">${args.scope_notes || "—"}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #9ca3af;">Budget</td>
              <td style="padding: 8px 0; color: #f3f4f6;">${args.budget_range || "Not provided"}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #9ca3af;">Timeline</td>
              <td style="padding: 8px 0; color: #f3f4f6;">${args.timeline || "Not provided"}</td>
            </tr>
            <tr style="border-top: 1px solid #333;">
              <td style="padding: 12px 0 8px; color: #9ca3af;">Name</td>
              <td style="padding: 12px 0 8px; color: #f3f4f6; font-weight: 500;">${args.contact_name || "—"}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #9ca3af;">Email</td>
              <td style="padding: 8px 0; color: #c0a080;">${args.contact_email || "—"}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #9ca3af;">Phone</td>
              <td style="padding: 8px 0; color: #f3f4f6;">${args.contact_phone || "—"}</td>
            </tr>
          </table>

          ${args.transcript_summary ? `
          <div style="margin-top: 16px; padding: 12px; background: #1a1a1a; border-radius: 8px; border: 1px solid #333;">
            <p style="color: #9ca3af; margin: 0 0 8px 0; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Conversation Summary</p>
            <p style="color: #f3f4f6; margin: 0; line-height: 1.5;">${args.transcript_summary}</p>
          </div>
          ` : ""}

          <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid #333;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">
              Conversation ID: ${args.conversation_id}<br>
              Visitor IP: ${args.visitor_ip || "unknown"}${args.visitor_location ? ` (${args.visitor_location})` : ""}<br>
              Status: ${args.qualified ? "Qualified" : "Unqualified"} · ${isEscalation ? "Escalated" : "Normal"}
            </p>
          </div>
        </div>
      </div>
    `;

    try {
      const visitorEmail = args.contact_email?.trim();
      const hasValidVisitorEmail = Boolean(visitorEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(visitorEmail));

      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "PeerBros Bot <noreply@peerbros.com>",
          to: ["sayem@peerbros.com"],
          reply_to: hasValidVisitorEmail ? visitorEmail : "sayem@peerbros.com",
          subject,
          html: htmlBody,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Resend API error:", response.status, errorText);
        return { sent: false, reason: "api_error", error: errorText };
      }

      const result = await response.json();
      console.log("Email sent successfully:", result);
      return { sent: true, id: result.id };
    } catch (error) {
      console.error("Failed to send email:", error);
      return { sent: false, reason: "exception", error: String(error) };
    }
  },
});

/**
 * Send an email with admin dashboard credentials.
 */
export const sendAdminCredentialsEmail = internalAction({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (_ctx, args) => {
    const resendApiKey = process.env.RESEND_API_KEY;

    if (!resendApiKey) {
      console.warn("RESEND_API_KEY not configured. Skipping email notification.");
      return;
    }

    try {
      const siteUrl = process.env.VITE_URL || 'https://peerbros.com';
      const htmlBody = `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #111;">PeerBros Admin Setup Complete</h2>
          <p style="color: #444; font-size: 16px;">
            Your admin account has been created. You can now log into the dashboard to view captured leads and chat histories.
          </p>
          
          <div style="background: #f4f4f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0 0 10px 0;"><strong>Dashboard URL:</strong> <a href="${siteUrl}/admin">${siteUrl}/admin</a></p>
            <p style="margin: 0 0 10px 0;"><strong>Email:</strong> ${args.email}</p>
            <p style="margin: 0;"><strong>Password:</strong> ${args.password}</p>
          </div>
          
          <p style="color: #666; font-size: 14px;">
            Please keep these credentials secure.
          </p>
        </div>
      `;

      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "PeerBros <noreply@peerbros.com>",
          to: [args.email],
          reply_to: "sayem@peerbros.com",
          subject: "PeerBros Admin Credentials",
          html: htmlBody,
        }),
      });

      if (!response.ok) {
        console.error("Resend API error:", response.status, await response.text());
        return;
      }
      
      console.log(`Credentials email sent to ${args.email}`);
    } catch (error) {
      console.error("Failed to send credentials email:", error);
    }
  },
});

/**
 * Validate a visitor's email (disposable check + MX lookup), generate a 6-digit OTP,
 * and email it via Resend.
 */
export const sendVerificationOtp = internalAction({
  args: {
    ip: v.string(),
    conversation_id: v.string(),
    email: v.string(),
  },
  handler: async (
    ctx,
    args
  ): Promise<{ ok: boolean; error?: string; wait_seconds?: number }> => {
    const emailCheck = await validateRealEmail(args.email);
    if (!emailCheck.valid) {
      return { ok: false, error: emailCheck.reason || "Invalid email address." };
    }

    const otpResult = await ctx.runMutation(internal.guards.createEmailOtp, {
      ip: args.ip,
      conversation_id: args.conversation_id,
      email: emailCheck.email,
    });

    if (!otpResult.ok || !otpResult.code) {
      if (otpResult.error === "blocked") {
        return { ok: false, error: "This IP has been blocked from using chat." };
      }
      if (otpResult.error === "ip_otp_rate_limited") {
        return {
          ok: false,
          error: "Too many verification requests. Please try again later.",
        };
      }
      if (otpResult.error === "cooldown") {
        return {
          ok: false,
          error: `Please wait ${otpResult.wait_seconds ?? 60}s before requesting another code.`,
          wait_seconds: otpResult.wait_seconds,
        };
      }
      return { ok: false, error: "Unable to create verification code." };
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      console.error("RESEND_API_KEY not configured — cannot send OTP email");
      return {
        ok: false,
        error: "Email verification is temporarily unavailable. Please email sayem@peerbros.com.",
      };
    }

    try {
      const htmlBody = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 20px;">
          <div style="background: #0a0a0a; border-radius: 12px; padding: 28px; color: #f3f4f6; border: 1px solid #262626;">
            <p style="color: #c0a080; font-size: 12px; text-transform: uppercase; letter-spacing: 1.5px; margin: 0 0 12px 0;">PeerBros Verification</p>
            <h2 style="color: #ffffff; margin: 0 0 12px 0; font-size: 20px;">Your 6-digit chat verification code</h2>
            <p style="color: #9ca3af; font-size: 14px; line-height: 1.6; margin: 0 0 20px 0;">
              Enter this code in the PeerBros chat window to verify your email and continue your project inquiry. It expires in 10 minutes.
            </p>
            <div style="background: #141414; border: 1px solid #333; border-radius: 10px; padding: 16px; text-align: center; margin-bottom: 20px;">
              <span style="font-family: monospace; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #c0a080;">${otpResult.code}</span>
            </div>
            <p style="color: #6b7280; font-size: 12px; margin: 0;">
              If you did not request this code on peerbros.com, you can ignore this email.
            </p>
          </div>
        </div>
      `;

      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "PeerBros <noreply@peerbros.com>",
          to: [emailCheck.email],
          reply_to: "sayem@peerbros.com",
          subject: `${otpResult.code} is your PeerBros verification code`,
          html: htmlBody,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error("Resend OTP error:", response.status, errText);
        return {
          ok: false,
          error: "Could not deliver code to that email address. Please check it and try again.",
        };
      }

      return { ok: true };
    } catch (error) {
      console.error("Failed to send OTP email:", error);
      return {
        ok: false,
        error: "Failed to send verification email. Please try again.",
      };
    }
  },
});

/**
 * Validate a visitor email (syntax, disposable/fake checks, and DNS MX records)
 * even when the chat AI is down and running in manual fallback mode.
 */
export const validateVisitorEmail = internalAction({
  args: {
    email: v.string(),
  },
  handler: async (_ctx, args) => {
    return await validateRealEmail(args.email);
  },
});
