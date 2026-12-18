export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length > 0 && trimmed.length <= 200 && EMAIL_REGEX.test(trimmed);
}

export interface ServerFormValidationRequest {
  name: string;
  email: string;
  phone?: string;
  message?: string;
  requirePhone?: boolean;
  requireMessage?: boolean;
}

export interface ServerFormValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  sanitized?: {
    name: string;
    email: string;
    phone: string;
    message: string;
  };
}

export async function validateFormOnServer(
  payload: ServerFormValidationRequest
): Promise<ServerFormValidationResult> {
  const response = await fetch('/api/forms/validate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);

  if (response.ok && data?.valid) {
    return {
      valid: true,
      errors: {},
      sanitized: data.sanitized,
    };
  }

  return {
    valid: false,
    errors:
      data?.errors && typeof data.errors === 'object'
        ? data.errors
        : { form: 'Please check your details and try again.' },
  };
}
