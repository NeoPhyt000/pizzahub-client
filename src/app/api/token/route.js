import { headers } from "next/headers";
import jwt from "jsonwebtoken";
import { auth } from "@/lib/auth";




export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return Response.json({ message: "Not authenticated" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  if (session.user.isBlocked) {
    return Response.json({ message: "Your account has been blocked" }, { status: 403, headers: { "Cache-Control": "no-store" } });
  }

  
  const token = jwt.sign({}, process.env.JWT_SECRET, {
    subject: String(session.user.id),
    issuer: "pizzahub",
    algorithm: "HS256",
    expiresIn: "15m",
  });

  return Response.json({ token }, { headers: { "Cache-Control": "no-store" } });
}