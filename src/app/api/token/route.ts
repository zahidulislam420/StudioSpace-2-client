import { cookies, headers } from "next/headers";
import { auth } from "@/lib/auth";
import jwt from "jsonwebtoken";

const tokenCookieName = "studio_token";
const tokenMaxAge = 7 * 24 * 60 * 60;

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET must be set before issuing auth tokens.");
  }

  return secret;
}

export async function POST() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return Response.json(
      { success: false, message: "You must be signed in to issue a token." },
      { status: 401 },
    );
  }

  const token = jwt.sign(
    {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
    },
    getJwtSecret(),
    { expiresIn: "7d" },
  );
  const cookieStore = await cookies();

  cookieStore.set(tokenCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: tokenMaxAge,
  });

  return Response.json({ success: true });
}

export async function DELETE() {
  const cookieStore = await cookies();

  cookieStore.set(tokenCookieName, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  return Response.json({ success: true });
}
