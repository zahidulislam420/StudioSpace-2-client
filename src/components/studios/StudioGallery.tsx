"use client";

import { FiImage } from "react-icons/fi";
import { A11y, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { StudioDetails } from "@/types";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

interface StudioGalleryProps {
  studio: StudioDetails;
}

export function StudioGallery({ studio }: StudioGalleryProps) {
  const title = studio.title || studio.name || "Studio";
  const images = Array.from(
    new Set(
      [studio.image, studio.featuredImage, ...(studio.gallery ?? [])].filter(
        (image): image is string => Boolean(image?.trim()),
      ),
    ),
  );

  if (images.length === 0) {
    return (
      <div className="grid aspect-[16/9] place-items-center rounded-2xl bg-base-200 text-base-content/50">
        <div className="text-center">
          <FiImage aria-hidden="true" className="mx-auto mb-2" size={40} />
          <p>No studio photos available</p>
        </div>
      </div>
    );
  }

  return (
    <Swiper
      a11y={{ enabled: true }}
      className="studio-gallery overflow-hidden rounded-2xl border border-base-300 bg-base-200"
      modules={[A11y, Navigation, Pagination]}
      navigation
      pagination={{ clickable: true }}
      slidesPerView={1}
      spaceBetween={0}
    >
      {images.map((image, index) => (
        <SwiperSlide key={`${image}-${index}`}>
          <div className="aspect-[16/9] w-full bg-base-200">
            <img
              alt={`${title} photo ${index + 1}`}
              className="h-full w-full object-cover"
              loading={index === 0 ? "eager" : "lazy"}
              src={image}
            />
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
