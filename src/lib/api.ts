export async function apiFetch<TResponse>(
  path: string,
  options: RequestInit = {},
): Promise<TResponse> {
  const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!configuredApiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL must be set before making API requests.");
  }

  const baseUrl = configuredApiUrl.endsWith("/")
    ? configuredApiUrl
    : `${configuredApiUrl}/`;
  const requestUrl = new URL(path.replace(/^\/+/, ""), baseUrl);
  const response = await fetch(requestUrl, {
    ...options,
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(
      `API request failed with status ${response.status} ${response.statusText}.`,
    );
  }

  return (await response.json()) as TResponse;
}
