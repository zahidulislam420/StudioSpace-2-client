import { AuthPageShell } from "@/components/auth/AuthPageShell";
import { LoginForm } from "@/components/auth/LoginForm";

interface LoginPageProps {
  searchParams: Promise<{ redirect?: string | string[] }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const redirectParam = params.redirect;
  const redirectTo =
    typeof redirectParam === "string" ? redirectParam : "/";

  return (
    <AuthPageShell
      description="Sign in to manage your studio bookings and listings."
      title="Welcome back"
    >
      <LoginForm redirectTo={redirectTo} />
    </AuthPageShell>
  );
}
