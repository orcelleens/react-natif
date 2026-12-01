import type { useSSO } from "@clerk/expo";

type SSOResult = Awaited<ReturnType<ReturnType<typeof useSSO>["startSSOFlow"]>>;

/** Explain incomplete SSO attempts without treating a closed browser as an error. */
export function getSocialAuthMessage({
  authSessionResult,
  createdSessionId,
  signIn,
  signUp,
}: SSOResult): string {
  if (authSessionResult?.type === "cancel" || authSessionResult?.type === "dismiss") {
    return "";
  }
  if (!authSessionResult) {
    return "Social sign-in is not ready yet. Please try again.";
  }
  if (authSessionResult.type !== "success") {
    return "Could not open social sign-in. Please try again.";
  }
  if (createdSessionId) {
    return "Could not activate your session. Please try again.";
  }

  // Clerk transfers new social users from sign-in to sign-up. The sign-in
  // resource may still have a status, so prefer the transferred sign-up.
  if (
    signUp?.status === "missing_requirements" &&
    (signIn?.firstFactorVerification?.status === "transferable" || !signIn?.status)
  ) {
    const missing = signUp.missingFields.map((field) => field.replace(/_/g, " "));
    const unverified = signUp.unverifiedFields.map((field) => field.replace(/_/g, " "));
    const steps = [
      missing.length ? `provide ${missing.join(", ")}` : "",
      unverified.length ? `verify ${unverified.join(", ")}` : "",
    ].filter(Boolean);
    return steps.length
      ? `To finish creating your account, please ${steps.join(" and ")}. This step is not yet available here; please contact support.`
      : "More information is required to finish creating your account. Please contact support.";
  }

  switch (signIn?.status) {
    case "needs_second_factor":
    case "needs_client_trust":
      return "Additional verification is required to sign in. Please use email and password if available, or contact support.";
    case "needs_new_password":
      return "You need to set a new password before signing in. Please contact support.";
    case "needs_identifier":
      return "An account identifier is required. Please sign in with your email address.";
    case "needs_first_factor":
      return "Your identity provider has not completed verification. Please try social sign-in again.";
    case "needs_protect_check":
      return "A security check is required to sign in. Please contact support.";
    default:
      return "Social authentication did not complete. Please try again or contact support.";
  }
}
