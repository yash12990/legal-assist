// This is a presentation-only role check. Browser storage does not enforce access control.
export const demoOwnerEmail = (import.meta.env.VITE_DEMO_OWNER_EMAIL || "owner@legalassist.demo")
  .trim()
  .toLowerCase();

export function isDemoOwner(email: string | undefined): boolean {
  return email?.trim().toLowerCase() === demoOwnerEmail;
}
