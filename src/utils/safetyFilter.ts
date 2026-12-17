export type SafetyViolation = 'phone' | 'email' | 'link' | null;

export interface SafetyCheckResult {
  allowed: boolean;
  violation: SafetyViolation;
  sanitizedPreview: string;
}

const BANGLA_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

function normalizeDigits(input: string): string {
  return input.replace(/[০-৯]/g, (ch) => BANGLA_DIGITS[ch] ?? ch);
}

// Matches Bangladesh mobile numbers: +8801[3-9]XXXXXXXX, 8801[3-9]XXXXXXXX, 01[3-9]XXXXXXXX
// Also catches common spaces, dashes, or dots inside the digits (e.g. 01712-345678, +880 1712 345 678)
const BD_PHONE_REGEX = /(?:\+?88\s*[-.]?\s*)?0?1[3-9](?:[\s.-]*\d){8}\b/;

// Matches email addresses
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i;

// Matches URLs, http/https, www., common domains (.com, .bd, .net, .org, .io, .xyz, etc.), t.me, wa.me, fb.com, m.me
const URL_REGEX =
  /(?:https?:\/\/[^\s]+|www\.[^\s]+|\b(?:t\.me|wa\.me|fb\.com|fb\.me|m\.me|bit\.ly|tinyurl\.com|instagram\.com|facebook\.com)\/[^\s]*|\b[a-zA-Z0-9-]{2,}\.(?:com|net|org|edu|gov|bd|io|me|co|xyz|info|biz|app|dev|ly|gg)(?:\/[^\s]*)?)/i;

export function checkMessageSafety(rawText: string): SafetyCheckResult {
  const normalized = normalizeDigits(rawText);

  if (BD_PHONE_REGEX.test(normalized)) {
    return {
      allowed: false,
      violation: 'phone',
      sanitizedPreview: normalized.replace(new RegExp(BD_PHONE_REGEX, 'g'), '[phone hidden]'),
    };
  }

  if (EMAIL_REGEX.test(rawText)) {
    return {
      allowed: false,
      violation: 'email',
      sanitizedPreview: rawText.replace(new RegExp(EMAIL_REGEX, 'gi'), '[email hidden]'),
    };
  }

  if (URL_REGEX.test(rawText)) {
    return {
      allowed: false,
      violation: 'link',
      sanitizedPreview: rawText.replace(new RegExp(URL_REGEX, 'gi'), '[link hidden]'),
    };
  }

  return {
    allowed: true,
    violation: null,
    sanitizedPreview: rawText,
  };
}
