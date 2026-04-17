function normalizeMessage(err) {
  if (!err) return '';
  if (typeof err === 'string') return err;
  if (typeof err?.message === 'string') return err.message;
  if (typeof err?.error?.message === 'string') return err.error.message;
  if (typeof err?.data?.message === 'string') return err.data.message;
  if (typeof err?.error === 'string') return err.error;
  return String(err);
}

function getErrorCode(err) {
  const maybe = err;
  if (!maybe) return undefined;
  if (typeof maybe.code === 'string') return maybe.code;
  if (typeof maybe?.error?.code === 'string') return maybe.error.code;
  if (typeof maybe?.data?.code === 'string') return maybe.data.code;
  if (typeof maybe?.cause?.code === 'string') return maybe.cause.code;
  return undefined;
}

function getErrorMessage(err) {
  const msg = normalizeMessage(err).trim();
  return msg;
}

function mapByCode(code) {
  if (!code) return null;
  const c = String(code);
  // Better Auth base error codes (see BASE_ERROR_CODES in @better-auth/core)
  switch (c) {
    case 'INVALID_EMAIL':
      return { message: 'Please enter a valid email address', field: 'email' };
    case 'INVALID_PASSWORD':
      return { message: 'Invalid credentials', field: 'password' };
    case 'INVALID_EMAIL_OR_PASSWORD':
      return { message: 'Invalid credentials', field: 'password' };
    case 'USER_NOT_FOUND':
      return { message: 'Invalid credentials', field: 'email' };
    case 'USER_ALREADY_EXISTS':
    case 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL':
      return { message: 'User already exists', field: 'email' };
    case 'EMAIL_NOT_VERIFIED':
      return { message: 'Please verify your email before signing in', field: 'email' };
    case 'PASSWORD_TOO_SHORT':
      return { message: 'Password is too short', field: 'password' };
    case 'PASSWORD_TOO_LONG':
      return { message: 'Password is too long', field: 'password' };
    case 'EMAIL_PASSWORD_DISABLED':
      return { message: 'Email/password sign-in is not enabled on the server', field: 'root' };
    case 'INVALID_CALLBACK_URL':
    case 'INVALID_REDIRECT_URL':
    case 'INVALID_ERROR_CALLBACK_URL':
      return { message: 'OAuth redirect/callback URL is invalid. Update the URLs in Google/GitHub console', field: 'root' };
    case 'CROSS_SITE_NAVIGATION_LOGIN_BLOCKED':
      return { message: 'Security check failed. Please try again', field: 'root' };
    default:
      return null;
  }
}

/**
 * Best-effort mapping from Better Auth / network errors to user-friendly messages.
 * Keep this conservative: only rewrite when we’re confident.
 */
export function getFriendlyAuthError(err) {
  const code = getErrorCode(err);
  const byCode = mapByCode(code);
  if (byCode) return byCode;

  const msg = getErrorMessage(err);
  if (!msg) return { message: 'Something went wrong. Please try again.', field: 'root' };

  const lower = msg.toLowerCase();

  if (lower.includes('failed to fetch') || lower.includes('networkerror')) {
    return { message: 'Can’t reach the server. Please check your connection and try again.', field: 'root' };
  }

  if (lower.includes('invalid email')) {
    return { message: 'Please enter a valid email address', field: 'email' };
  }
  if (lower.includes('email already') || lower.includes('already exists')) {
    return { message: 'User already exists', field: 'email' };
  }

  if (
    lower.includes('invalid credentials') ||
    (lower.includes('invalid') && lower.includes('password')) ||
    (lower.includes('invalid') && lower.includes('email') && lower.includes('password')) ||
    lower.includes('incorrect password')
  ) {
    return { message: 'Invalid credentials', field: 'password' };
  }

  if (lower.includes('user not found') || lower.includes('account not found')) {
    return { message: 'Invalid credentials', field: 'email' };
  }

  if (lower.includes('too many') || lower.includes('rate limit')) {
    return { message: 'Too many attempts. Please wait a moment and try again.', field: 'root' };
  }

  if (lower.includes('unauthorized') || lower.includes('forbidden')) {
    return { message: 'You’re not allowed to perform that action', field: 'root' };
  }

  return { message: msg, field: 'root' };
}

export function toFriendlyAuthError(err) {
  return getFriendlyAuthError(err).message;
}

