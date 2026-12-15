import { Suspense } from "react";
import {
  ExploreStudios,
  ExploreStudiosFallback,
} from "@/components/studios/ExploreStudios";

export default function StudiosPage() {
  return (
    <Suspense fallback={<ExploreStudiosFallback />}>
      <ExploreStudios />
    </Suspense>
  );
}
