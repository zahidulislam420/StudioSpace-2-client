import { Spinner } from "@/components/ui/Spinner";

export default function UpdateStudioLoading() {
  return (
    <section className="flex flex-1 items-center justify-center px-4 py-16">
      <Spinner label="Loading studio details" />
    </section>
  );
}
