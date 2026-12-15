import { AuthPageShell } from "@/components/auth/AuthPageShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthPageShell
      description="Create an account to find and book independent creative spaces."
      title="Join StudioSpace"
    >
      <RegisterForm />
    </AuthPageShell>
  );
}
