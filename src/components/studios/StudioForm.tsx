"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { toast } from "react-hot-toast";
import { FiLoader, FiPlus, FiUpload, FiX } from "react-icons/fi";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { STUDIO_CATEGORIES } from "@/lib/constants";
import { Spinner } from "@/components/ui/Spinner";
import type { StudioLocation } from "@/types";

const AMENITY_SUGGESTIONS = [
  "Natural Light",
  "Soundproofing",
  "Green Screen",
  "Lighting Kit",
  "Wi-Fi",
  "Air Conditioning",
  "Parking",
  "Changing Room",
  "Kitchenette",
  "Backdrop Rolls",
] as const;

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const OVERVIEW_MIN_LENGTH = 40;

export interface StudioFormValues {
  title: string;
  category: string;
  hourlyRate: number;
  securityDeposit: number;
  maxCapacity: number;
  location: string;
  image: string;
  gallery: string[];
  amenities: string[];
  overview: string;
}

export type StudioFormInitialValues = Partial<
  Omit<StudioFormValues, "location">
> & {
  name?: string;
  featuredImage?: string;
  location?: string | StudioLocation;
};

interface StudioFormProps {
  mode: "create" | "edit";
  initialValues: StudioFormInitialValues;
  onSubmit: (values: StudioFormValues) => Promise<void>;
  submitting: boolean;
}

type FormFields = Omit<StudioFormValues, "hourlyRate" | "securityDeposit" | "maxCapacity"> & {
  hourlyRate: string;
  securityDeposit: string;
  maxCapacity: string;
};

type FormField = keyof FormFields;
type FieldErrors = Partial<Record<FormField, string>>;

function getLocationValue(location: string | StudioLocation | undefined): string {
  if (typeof location === "string") {
    return location;
  }

  if (location) {
    return [location.address, location.city, location.state]
      .filter(Boolean)
      .join(", ");
  }

  return "";
}

function isValidImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function addAmenities(current: string[], incoming: string[]): string[] {
  const next = [...current];
  const existing = new Set(current.map((amenity) => amenity.toLowerCase()));

  for (const candidate of incoming) {
    const amenity = candidate.trim();
    const normalized = amenity.toLowerCase();
    if (amenity && !existing.has(normalized)) {
      next.push(amenity);
      existing.add(normalized);
    }
  }

  return next;
}

function uploadImage(
  file: File,
  onProgress: (progress: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const apiKey = process.env.NEXT_PUBLIC_IMGBB_KEY;
    if (!apiKey) {
      reject(new Error("Image uploads are not configured. Please paste an image URL instead."));
      return;
    }

    const formData = new FormData();
    formData.append("image", file);
    const request = new XMLHttpRequest();

    request.open(
      "POST",
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
    );
    request.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    });
    request.addEventListener("load", () => {
      let payload: unknown;
      try {
        payload = JSON.parse(request.responseText);
      } catch {
        reject(new Error("The image service returned an invalid response."));
        return;
      }

      if (request.status < 200 || request.status >= 300) {
        const message =
          typeof payload === "object" &&
          payload !== null &&
          "error" in payload &&
          typeof payload.error === "object" &&
          payload.error !== null &&
          "message" in payload.error &&
          typeof payload.error.message === "string"
            ? payload.error.message
            : "The image could not be uploaded.";
        reject(new Error(message));
        return;
      }

      if (
        typeof payload === "object" &&
        payload !== null &&
        "data" in payload &&
        typeof payload.data === "object" &&
        payload.data !== null &&
        "url" in payload.data &&
        typeof payload.data.url === "string"
      ) {
        resolve(payload.data.url);
        return;
      }

      reject(new Error("The image service did not return an image URL."));
    });
    request.addEventListener("error", () => {
      reject(new Error("The image upload failed. Check your connection and try again."));
    });
    request.addEventListener("abort", () => {
      reject(new Error("The image upload was cancelled."));
    });
    request.send(formData);
  });
}

function validate(values: FormFields): FieldErrors {
  const errors: FieldErrors = {};
  const hourlyRate = Number(values.hourlyRate);
  const securityDeposit = Number(values.securityDeposit);
  const maxCapacity = Number(values.maxCapacity);

  if (values.title.trim().length < 5) {
    errors.title = "Enter a title with at least 5 characters.";
  }
  if (!values.category) {
    errors.category = "Choose a studio category.";
  }
  if (!values.hourlyRate || !Number.isFinite(hourlyRate) || hourlyRate <= 0) {
    errors.hourlyRate = "Enter an hourly rate greater than 0.";
  }
  if (
    values.securityDeposit === "" ||
    !Number.isFinite(securityDeposit) ||
    securityDeposit < 0
  ) {
    errors.securityDeposit = "Enter a security deposit of 0 or more.";
  }
  if (
    values.maxCapacity === "" ||
    !Number.isInteger(maxCapacity) ||
    maxCapacity < 1
  ) {
    errors.maxCapacity = "Enter a whole number of at least 1.";
  }
  if (!values.location.trim()) {
    errors.location = "Enter the studio address or location.";
  }
  if (!values.image.trim() || !isValidImageUrl(values.image.trim())) {
    errors.image = "Enter a valid image URL beginning with http:// or https://.";
  }
  if (values.amenities.length === 0) {
    errors.amenities = "Add at least one amenity.";
  }
  if (values.overview.trim().length < OVERVIEW_MIN_LENGTH) {
    errors.overview = `Write at least ${OVERVIEW_MIN_LENGTH} characters about your studio.`;
  }

  return errors;
}

export function StudioForm({
  mode,
  initialValues,
  onSubmit,
  submitting,
}: StudioFormProps) {
  const { user, loading: userLoading } = useCurrentUser();
  const [values, setValues] = useState<FormFields>(() => ({
    title: initialValues.title ?? initialValues.name ?? "",
    category: initialValues.category ?? "",
    hourlyRate:
      initialValues.hourlyRate == null ? "" : String(initialValues.hourlyRate),
    securityDeposit:
      initialValues.securityDeposit == null
        ? ""
        : String(initialValues.securityDeposit),
    maxCapacity:
      initialValues.maxCapacity == null ? "" : String(initialValues.maxCapacity),
    location: getLocationValue(initialValues.location),
    image: initialValues.image ?? initialValues.featuredImage ?? "",
    gallery: initialValues.gallery ?? [],
    amenities: initialValues.amenities ?? [],
    overview: initialValues.overview ?? "",
  }));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [amenityInput, setAmenityInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  function updateField<Field extends FormField>(
    field: Field,
    value: FormFields[Field],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleAmenityInput(value: string) {
    const segments = value.split(",");
    if (segments.length > 1) {
      updateField("amenities", addAmenities(values.amenities, segments.slice(0, -1)));
      setAmenityInput(segments[segments.length - 1] ?? "");
      return;
    }

    setAmenityInput(value);
    setErrors((current) => ({ ...current, amenities: undefined }));
  }

  function addTypedAmenities() {
    const additions = amenityInput
      .split(",")
      .map((amenity) => amenity.trim())
      .filter(Boolean);

    if (additions.length > 0) {
      updateField("amenities", addAmenities(values.amenities, additions));
      setAmenityInput("");
    }
  }

  function handleAmenityKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTypedAmenities();
    }
  }

  async function handleImageUpload(file: File | undefined) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      const message = "Choose an image file to upload.";
      updateField("image", values.image);
      setErrors((current) => ({ ...current, image: message }));
      toast.error(message);
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      const message = "Choose an image smaller than 5 MB.";
      setErrors((current) => ({ ...current, image: message }));
      toast.error(message);
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setErrors((current) => ({ ...current, image: undefined }));

    try {
      const imageUrl = await uploadImage(file, setUploadProgress);
      updateField("image", imageUrl);
      setUploadProgress(100);
      toast.success("Image uploaded successfully.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "The image could not be uploaded.";
      setErrors((current) => ({ ...current, image: message }));
      toast.error(message);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submittedAmenities = addAmenities(
      values.amenities,
      amenityInput.split(","),
    );
    const submittedValues = { ...values, amenities: submittedAmenities };

    const nextErrors = validate(submittedValues);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || uploading) return;

    setValues(submittedValues);
    setAmenityInput("");
    await onSubmit({
      title: values.title.trim(),
      category: values.category,
      hourlyRate: Number(values.hourlyRate),
      securityDeposit: Number(values.securityDeposit),
      maxCapacity: Number(values.maxCapacity),
      location: values.location.trim(),
      image: values.image.trim(),
      gallery: values.gallery.includes(values.image.trim())
        ? values.gallery
        : [values.image.trim(), ...values.gallery],
      amenities: submittedValues.amenities,
      overview: values.overview.trim(),
    });
  }

  const inputClass = (field: FormField) =>
    `input input-bordered w-full ${errors[field] ? "input-error" : ""}`;
  const selectClass = (field: FormField) =>
    `select select-bordered w-full ${errors[field] ? "select-error" : ""}`;
  const overviewClass = `textarea textarea-bordered min-h-36 w-full ${
    errors.overview ? "textarea-error" : ""
  }`;

  return (
    <form
      className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm sm:p-8"
      noValidate
      onSubmit={handleSubmit}
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <label className="form-control">
          <span className="label-text mb-2 font-medium">Title</span>
          <input
            aria-invalid={Boolean(errors.title)}
            className={inputClass("title")}
            maxLength={120}
            onChange={(event) => updateField("title", event.target.value)}
            placeholder="A bright, flexible photo studio"
            value={values.title}
          />
          {errors.title && <span className="mt-1 text-sm text-error">{errors.title}</span>}
        </label>

        <label className="form-control">
          <span className="label-text mb-2 font-medium">Category</span>
          <select
            aria-invalid={Boolean(errors.category)}
            className={selectClass("category")}
            onChange={(event) => updateField("category", event.target.value)}
            value={values.category}
          >
            <option value="">Select a category</option>
            {STUDIO_CATEGORIES.map(({ name }) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          {errors.category && <span className="mt-1 text-sm text-error">{errors.category}</span>}
        </label>

        <label className="form-control">
          <span className="label-text mb-2 font-medium">Hourly Rate ($)</span>
          <input
            aria-invalid={Boolean(errors.hourlyRate)}
            className={inputClass("hourlyRate")}
            min="0.01"
            onChange={(event) => updateField("hourlyRate", event.target.value)}
            placeholder="75"
            step="0.01"
            type="number"
            value={values.hourlyRate}
          />
          {errors.hourlyRate && <span className="mt-1 text-sm text-error">{errors.hourlyRate}</span>}
        </label>

        <label className="form-control">
          <span className="label-text mb-2 font-medium">Security Deposit ($)</span>
          <input
            aria-invalid={Boolean(errors.securityDeposit)}
            className={inputClass("securityDeposit")}
            min="0"
            onChange={(event) =>
              updateField("securityDeposit", event.target.value)
            }
            placeholder="0"
            step="0.01"
            type="number"
            value={values.securityDeposit}
          />
          {errors.securityDeposit && (
            <span className="mt-1 text-sm text-error">{errors.securityDeposit}</span>
          )}
        </label>

        <label className="form-control">
          <span className="label-text mb-2 font-medium">Max Capacity</span>
          <input
            aria-invalid={Boolean(errors.maxCapacity)}
            className={inputClass("maxCapacity")}
            min="1"
            onChange={(event) => updateField("maxCapacity", event.target.value)}
            placeholder="8"
            step="1"
            type="number"
            value={values.maxCapacity}
          />
          {errors.maxCapacity && <span className="mt-1 text-sm text-error">{errors.maxCapacity}</span>}
        </label>

        <label className="form-control">
          <span className="label-text mb-2 font-medium">Location / Address</span>
          <input
            aria-invalid={Boolean(errors.location)}
            className={inputClass("location")}
            onChange={(event) => updateField("location", event.target.value)}
            placeholder="Street address, city, and state"
            value={values.location}
          />
          {errors.location && <span className="mt-1 text-sm text-error">{errors.location}</span>}
        </label>
      </div>

      <section className="mt-7">
        <h2 className="mb-3 font-display text-lg font-semibold">Main Image</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="form-control">
            <span className="label-text mb-2 font-medium">Upload an image (max 5 MB)</span>
            <input
              accept="image/*"
              className="file-input file-input-bordered w-full"
              disabled={uploading || submitting}
              onChange={(event) => {
                void handleImageUpload(event.target.files?.[0]);
                event.currentTarget.value = "";
              }}
              type="file"
            />
          </label>
          <label className="form-control">
            <span className="label-text mb-2 font-medium">Or paste an image URL</span>
            <input
              aria-invalid={Boolean(errors.image)}
              className={inputClass("image")}
              disabled={uploading}
              onChange={(event) => updateField("image", event.target.value)}
              placeholder="https://example.com/studio.jpg"
              type="url"
              value={values.image}
            />
          </label>
        </div>
        {uploading && (
          <div className="mt-3 flex items-center gap-3" role="status">
            <FiLoader aria-hidden="true" className="animate-spin text-primary" />
            <progress
              aria-label="Image upload progress"
              className="progress progress-primary w-full max-w-sm"
              max={100}
              value={uploadProgress}
            />
            <span className="text-sm text-base-content/70">{uploadProgress}%</span>
          </div>
        )}
        {errors.image && <p className="mt-2 text-sm text-error">{errors.image}</p>}
        {values.image && isValidImageUrl(values.image) && (
          <figure className="mt-4 max-w-md overflow-hidden rounded-xl border border-base-300 bg-base-200">
            {/* Remote image hosts are user-provided and may not be configured for next/image. */}
            <img
              alt="Preview of the main studio image"
              className="aspect-[16/9] w-full object-cover"
              src={values.image}
            />
          </figure>
        )}
      </section>

      <section className="mt-7">
        <label className="form-control">
          <span className="label-text mb-2 font-medium">Amenities</span>
          <div className="join w-full">
            <input
              aria-invalid={Boolean(errors.amenities)}
              className={`input input-bordered join-item min-w-0 flex-1 ${
                errors.amenities ? "input-error" : ""
              }`}
              onChange={(event) => handleAmenityInput(event.target.value)}
              onKeyDown={handleAmenityKeyDown}
              placeholder="Type an amenity, then press Enter or comma"
              value={amenityInput}
            />
            <button
              aria-label="Add amenity"
              className="btn btn-primary join-item"
              onClick={addTypedAmenities}
              type="button"
            >
              <FiPlus aria-hidden="true" />
              Add
            </button>
          </div>
          {errors.amenities && <span className="mt-1 text-sm text-error">{errors.amenities}</span>}
        </label>
        {values.amenities.length > 0 && (
          <ul aria-label="Selected amenities" className="mt-3 flex flex-wrap gap-2">
            {values.amenities.map((amenity) => (
              <li className="badge badge-lg gap-1 border-primary/30 bg-primary/15" key={amenity}>
                {amenity}
                <button
                  aria-label={`Remove ${amenity}`}
                  className="btn btn-ghost btn-xs btn-circle"
                  onClick={() =>
                    updateField(
                      "amenities",
                      values.amenities.filter((item) => item !== amenity),
                    )
                  }
                  type="button"
                >
                  <FiX aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4">
          <p className="mb-2 text-sm text-base-content/70">Quick add</p>
          <div className="flex flex-wrap gap-2">
            {AMENITY_SUGGESTIONS.map((amenity) => {
              const selected = values.amenities.some(
                (item) => item.toLowerCase() === amenity.toLowerCase(),
              );
              return (
                <button
                  className={`btn btn-xs ${selected ? "btn-primary" : "btn-outline"}`}
                  disabled={selected}
                  key={amenity}
                  onClick={() =>
                    updateField("amenities", addAmenities(values.amenities, [amenity]))
                  }
                  type="button"
                >
                  {amenity}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mt-7">
        <label className="form-control">
          <span className="label-text mb-2 font-medium">Detailed Overview</span>
          <textarea
            aria-invalid={Boolean(errors.overview)}
            className={overviewClass}
            maxLength={3000}
            onChange={(event) => updateField("overview", event.target.value)}
            placeholder="Describe the studio, its atmosphere, and what makes it useful for a creative project."
            value={values.overview}
          />
          <span className="mt-1 flex items-center justify-between gap-3 text-sm text-base-content/65">
            {errors.overview ? (
              <span className="text-error">{errors.overview}</span>
            ) : (
              <span>At least {OVERVIEW_MIN_LENGTH} characters.</span>
            )}
            <span aria-live="polite">
              {values.overview.length} / 3000
            </span>
          </span>
        </label>
      </section>

      <section className="mt-7">
        <h2 className="mb-3 font-display text-lg font-semibold">Host Information</h2>
        {userLoading ? (
          <Spinner className="py-2" label="Loading host information" />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="form-control">
              <span className="label-text mb-2 font-medium">Host Name</span>
              <input
                className="input input-bordered w-full"
                disabled
                value={user?.name ?? ""}
              />
            </label>
            <label className="form-control">
              <span className="label-text mb-2 font-medium">Host Email</span>
              <input
                className="input input-bordered w-full"
                disabled
                value={user?.email ?? ""}
              />
            </label>
          </div>
        )}
      </section>

      <div className="mt-8 flex justify-end border-t border-base-300 pt-6">
        <button
          className="btn btn-primary min-w-44"
          disabled={submitting || uploading || userLoading || !user}
          type="submit"
        >
          {submitting ? (
            <>
              <FiLoader aria-hidden="true" className="animate-spin" />
              Saving...
            </>
          ) : mode === "create" ? (
            <>
              <FiUpload aria-hidden="true" />
              Create Listing
            </>
          ) : (
            "Save Changes"
          )}
        </button>
      </div>
    </form>
  );
}
