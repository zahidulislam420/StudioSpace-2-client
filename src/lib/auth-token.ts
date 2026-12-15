let tokenRequest: Promise<void> | null = null;

export async function issueAuthToken(): Promise<void> {
  if (tokenRequest) {
    return tokenRequest;
  }

  const request = (async () => {
    const response = await fetch("/api/token", { method: "POST" });
    const result: unknown = await response.json();

    if (!response.ok) {
      const message =
        typeof result === "object" &&
        result !== null &&
        "message" in result &&
        typeof result.message === "string"
          ? result.message
          : "Unable to establish the server session.";

      throw new Error(message);
    }
  })();

  tokenRequest = request;

  try {
    await request;
  } finally {
    if (tokenRequest === request) {
      tokenRequest = null;
    }
  }
}
