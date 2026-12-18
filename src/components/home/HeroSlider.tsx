"use client";

import Link from "next/link";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";

const slides = [
  {
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=2000&q=85",
    imageAlt: "Sunlit creative workspace with a long studio table",
    eyebrow: "A better space for every idea",
    headline: "Make room for what you imagine.",
    subtext: "Discover distinctive studios ready for your next creative session.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1503095396549-807759245b35?w=2000&q=85",
    imageAlt: "Production set prepared for a film shoot",
    eyebrow: "From first take to final frame",
    headline: "Find the setting your story deserves.",
    subtext: "Book inspiring production spaces by the hour, without the guesswork.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=2000&q=85",
    imageAlt: "Audio production studio with microphones and mixing equipment",
    eyebrow: "Your next great session starts here",
    headline: "Bring your creative crew together.",
    subtext: "Explore welcoming spaces built for recording, making, and meeting.",
  },
];

export function HeroSlider() {
  return (
    <section aria-label="StudioSpace highlights" className="relative">
      <Swiper
        autoplay={{
          delay: 6000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        className="h-[min(76vh,700px)] min-h-[520px]"
        effect="fade"
        fadeEffect={{ crossFade: true }}
        loop
        modules={[Autoplay, EffectFade, Pagination]}
        pagination={{ clickable: true }}
        speed={700}
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={slide.headline}>
            <div className="relative flex h-full items-center overflow-hidden bg-neutral">
              <img
                alt={slide.imageAlt}
                className="absolute inset-0 h-full w-full object-cover"
                fetchPriority={index === 0 ? "high" : "auto"}
                loading={index === 0 ? "eager" : "lazy"}
                src={slide.image}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20"
              />
              <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 text-white sm:px-6 lg:px-8">
                <div className="max-w-3xl">
                  <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-primary sm:text-base">
                    {slide.eyebrow}
                  </p>
                  <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-7xl">
                    {slide.headline}
                  </h1>
                  <p className="mt-5 max-w-xl text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
                    {slide.subtext}
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link className="btn btn-primary" href="/studios">
                      Explore Studios
                    </Link>
                    <Link
                      className="btn border-white/70 bg-transparent text-white hover:border-white hover:bg-white hover:text-neutral"
                      href="/add-studio"
                    >
                      Host Your Space
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
