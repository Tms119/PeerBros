"use node";

import dns from "node:dns/promises";

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamail.info",
  "guerrillamail.net",
  "guerrillamail.org",
  "sharklasers.com",
  "grr.la",
  "tempmail.com",
  "temp-mail.org",
  "temp-mail.io",
  "10minutemail.com",
  "10minutemail.net",
  "yopmail.com",
  "yopmail.fr",
  "yopmail.net",
  "trashmail.com",
  "trashmail.net",
  "throwawaymail.com",
  "getnada.com",
  "nada.email",
  "maildrop.cc",
  "dispostable.com",
  "mintemail.com",
  "fakeinbox.com",
  "mohmal.com",
  "emailondeck.com",
  "burnermail.io",
  "mailnesia.com",
  "spambog.com",
  "mailcatch.com",
  "tempr.email",
  "dropmail.me",
  "inboxbear.com",
  "mytemp.email",
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "fake.com",
  "invalid.com",
  "localhost",
]);

const FAKE_LOCAL_PARTS = new Set([
  "test",
  "fake",
  "asdf",
  "qwerty",
  "noreply",
  "no-reply",
  "none",
  "null",
  "spam",
  "junk",
  "abc",
  "123",
  "xyz",
  "aaa",
  "aaaa",
]);

export interface EmailValidationResult {
  valid: boolean;
  email: string;
  reason?: string;
}

/**
 * Validate email syntax, reject disposable/fake patterns, and verify DNS MX records.
 */
export async function validateRealEmail(rawEmail: string): Promise<EmailValidationResult> {
  const email = rawEmail.trim().toLowerCase();
  const basicRegex = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/;

  if (!email || email.length > 254 || !basicRegex.test(email)) {
    return { valid: false, email, reason: "Please enter a valid email address." };
  }

  const [localPart, domain] = email.split("@");
  if (!localPart || !domain || localPart.length < 2) {
    return { valid: false, email, reason: "Please enter a real email address." };
  }

  if (DISPOSABLE_DOMAINS.has(domain)) {
    return {
      valid: false,
      email,
      reason: "Disposable or placeholder email addresses are not accepted.",
    };
  }

  if (FAKE_LOCAL_PARTS.has(localPart) && ["gmail.com", "yahoo.com", "outlook.com", "hotmail.com"].includes(domain)) {
    return {
      valid: false,
      email,
      reason: "Please provide your real email address so our team can reach you.",
    };
  }

  try {
    const mxRecords = await Promise.race([
      dns.resolveMx(domain),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("mx_timeout")), 2500)
      ),
    ]);

    if (!Array.isArray(mxRecords) || mxRecords.length === 0) {
      return {
        valid: false,
        email,
        reason: "That email domain cannot receive mail. Please use a real email address.",
      };
    }
  } catch (err: any) {
    // Only fail hard when DNS confirms domain/MX doesn't exist; allow transient DNS timeouts
    if (err?.message !== "mx_timeout") {
      return {
        valid: false,
        email,
        reason: "That email domain does not appear to accept email. Please double check it.",
      };
    }
  }

  return { valid: true, email };
}
