// Email verification for email/password accounts. Google accounts are
// verified by Google already. A verified email proves the address belongs to
// the learner; Admin > Admins only accepts verified emails, and the security
// rules only let a profile say email_verified: true when the login is verified.
import { sendEmailVerification } from "firebase/auth";

// True when this login still has to verify its email
export function needsEmailVerification(user) {
  if (!user || user.emailVerified) return false;
  return user.providerData.some((p) => p.providerId === "password");
}

// Sends the email with the verification link. The link brings the learner
// back to the app (this site's address), which then notices the change.
export function sendVerificationEmail(user) {
  const returnUrl = `${window.location.origin}${window.location.pathname}`;
  return sendEmailVerification(user, { url: returnUrl });
}
