import { Brand } from "@/components/layout/Brand";
import { Spinner } from "@/components/ui/Spinner";

export default function Loading() {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-16">
      <Brand />
      <Spinner label="Preparing your creative space" />
    </section>
  );
}
