import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth, usersCollection } from "@/lib/auth";

const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

// One time role choice for accounts created with Google. Admin can never be chosen here.
export async function POST(request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return json({ message: "Not authenticated" }, 401);
  if (session.user.roleSelected !== false) return json({ message: "Your role is already set" }, 409);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ message: "Invalid request" }, 400);
  }

  const role = body?.role;
  if (!["vendor", "customer"].includes(role)) return json({ message: "Choose a valid role" }, 400);

  const businessName = String(body?.businessName || "").trim();
  if (role === "vendor" && businessName.length < 2) return json({ message: "Enter your restaurant name" }, 400);

  const id = session.user.id;
  const filter = /^[a-f0-9]{24}$/i.test(id) ? { _id: new ObjectId(id) } : { id };
  const set = { role, roleSelected: true, updatedAt: new Date() };
  if (role === "vendor") set.businessName = businessName;

  // roleSelected:false in the filter makes this work only once, even with double clicks
  const { matchedCount } = await usersCollection.updateOne({ ...filter, roleSelected: false }, { $set: set });
  if (!matchedCount) return json({ message: "Your role is already set" }, 409);

  return json({ success: true, role });
}