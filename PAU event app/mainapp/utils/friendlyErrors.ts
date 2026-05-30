export function friendlyErrorMessage(error: any): string {
  const code = (error && (error.code || error.message)) || String(error || "");
  const msg = String(code).toLowerCase();

  // Firebase auth codes
  if (msg.includes("auth/email-already-in-use") || msg.includes("email already")) {
    return "This email is already registered. Try signing in or use a different email.";
  }
  if (msg.includes("auth/invalid-email") || msg.includes("invalid email")) {
    return "That email address doesn't look right. Please check and try again.";
  }
  if (msg.includes("auth/wrong-password") || msg.includes("wrong password")) {
    return "Incorrect password. Please try again or reset your password.";
  }
  if (msg.includes("auth/user-not-found") || msg.includes("no user record")) {
    return "No account found with that email. Please sign up first.";
  }
  if (msg.includes("auth/weak-password") || msg.includes("weak-password")) {
    return "Password is too weak. Use at least 6 characters.";
  }
  if (msg.includes("auth/network-request-failed") || msg.includes("network")) {
    return "Network error. Check your internet connection and try again.";
  }

  // Common http / server errors
  if (msg.includes("timeout") || msg.includes("timed out")) {
    return "Request timed out. Please try again.";
  }

  // Default fallback
  return "Something went wrong. Please try again.";
}
