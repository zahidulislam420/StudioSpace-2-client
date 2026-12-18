import { toast } from "react-hot-toast";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface ApiFetchConfig {
  redirectOnUnauthorized?: boolean;
}

function getErrorMessage(body: unknown, fallback: string): string {
  if (
    typeof body === "object" &&
    body !== null &&
    "message" in body &&
    typeof body.message === "string"
  ) {
    return body.message;
  }

  return fallback;
}

export async function apiFetch<TResponse>(
  path: string,
  options: RequestInit = {},
  config: ApiFetchConfig = {},
): Promise<TResponse> {
  const normalizedPath = path.replace(/^\/+/, "");
  const isBrowser = typeof window !== "undefined";
  let requestUrl: string | URL;

  if (isBrowser) {
    requestUrl = `/server-api/${normalizedPath}`;
  } else {
    const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!configuredApiUrl) {
      throw new Error(
        "NEXT_PUBLIC_API_URL must be set before making API requests.",
      );
    }

    requestUrl = new URL(
      normalizedPath,
      `${configuredApiUrl.replace(/\/+$/, "")}/api/`,
    );
  }

  const response = await fetch(requestUrl, {
    ...options,
    credentials: "include",
  });

  let body: unknown;

  try {
    body = await response.json();
  } catch {
    if (response.ok) {
      throw new ApiError(
        response.status,
        "The API returned an invalid JSON response.",
      );
    }
  }

  if (!response.ok) {
    const error = new ApiError(
      response.status,
      getErrorMessage(
        body,
        `API request failed with status ${response.status} ${response.statusText}.`,
      ),
    );

    if (
      response.status === 401 &&
      isBrowser &&
      config.redirectOnUnauthorized !== false
    ) {
      toast.error("Please log in again");
      window.location.assign("/login");
    }

    throw error;
  }

  return body as TResponse;
}
