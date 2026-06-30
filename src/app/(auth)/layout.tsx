/**
 * AuthLayout — Layout wrapper for all authentication pages (/login, etc.).
 *
 * Renders a full-viewport centered container with the platform's dark-mode
 * aesthetic. Provides a consistent visual frame (logo + gradient backdrop)
 * for the SignIn / SignUp forms.
 *
 * @param children - The nested auth page content (e.g., LoginPage).
 * @returns A centered layout with branding for unauthenticated routes.
 */
export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 relative overflow-hidden">
      {/* Decorative gradient orbs for visual depth */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-600/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[400px] h-[400px] rounded-full bg-violet-600/15 blur-[100px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-md px-4">{children}</div>
    </div>
  );
}
