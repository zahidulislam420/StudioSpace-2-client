import { Suspense } from "react";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import {
  FeaturedStudios,
  FeaturedStudiosFallback,
} from "@/components/home/FeaturedStudios";
import { HeroSlider } from "@/components/home/HeroSlider";
import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";
import { HostGuarantee } from "@/components/home/HostGuarantee";
import { HowItWorks } from "@/components/home/HowItWorks";

export default function Home() {
  return (
    <>
      <HeroSlider />
      <CategoryGrid />
      <section className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <HomeSectionHeading
            description="Explore creative spaces with standout ratings from the community."
            title="Featured studios"
          />
          <Suspense fallback={<FeaturedStudiosFallback />}>
            <FeaturedStudios />
          </Suspense>
        </div>
      </section>
      <HowItWorks />
      <HostGuarantee />
    </>
  );
}
