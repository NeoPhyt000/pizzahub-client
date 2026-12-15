import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { MongoClient } from "mongodb";
import { passwordRules } from "@/lib/validators";


const globalForMongo = globalThis;
const client = globalForMongo._pizzaMongoClient ?? new MongoClient(process.env.MONGODB_URI);
if (process.env.NODE_ENV !== "production") globalForMongo._pizzaMongoClient = client;

const db = client.db(process.env.DB_NAME || undefined);


export const usersCollection = db.collection("users");


const SELF_SERVICE_ROLES = ["vendor", "customer"];
const PROTECTED_FIELDS = ["role", "roleSelected", "isBlocked", "subscriptionPlan", "subscriptionExpiresAt"];


const clean = (url) => String(url || "").trim().replace(/\/$/, "");
const siteUrl = clean(process.env.BETTER_AUTH_URL);
const vercelOrigins = [process.env.VERCEL_PROJECT_PRODUCTION_URL, process.env.VERCEL_URL]
  .filter(Boolean)
  .map((host) => `https://${host}`);
const extraOrigins = (process.env.TRUSTED_ORIGINS || "").split(",").map(clean).filter(Boolean);

const trustedOrigins = [...new Set([siteUrl, ...vercelOrigins, ...extraOrigins, "http://localhost:3000"].filter(Boolean))];

export const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL: siteUrl || undefined,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins,

  user: {
    modelName: "users", 
    additionalFields: {
      role: { type: "string", required: false, input: true },
      roleSelected: { type: "boolean", required: false, defaultValue: false, input: false },
      businessName: { type: "string", required: false, input: true },
      isBlocked: { type: "boolean", required: false, defaultValue: false, input: false },
      subscriptionPlan: { type: "string", required: false, defaultValue: "free", input: false },
      subscriptionExpiresAt: { type: "date", required: false, input: false },
    },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: true,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },

  hooks: {
    // The sign up form checks these rules too, but the API must not trust the form
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const password = String(ctx.body?.password || "");
      if (!passwordRules.every((rule) => rule.test(password))) {
        throw new APIError("BAD_REQUEST", {
          message: "Password must be 6+ characters with an uppercase and a lowercase letter",
        });
      }
    }),
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const chosen = SELF_SERVICE_ROLES.includes(user.role);
          return {
            data: {
              ...user,
              role: chosen ? user.role : "customer",
              roleSelected: chosen,
              isBlocked: false,
              subscriptionPlan: "free",
            },
          };
        },
      },
      update: {
        // Returned data is merged over the original, so leaving a field out does not remove it. Reject instead.
        before: async (data) => {
          if (PROTECTED_FIELDS.some((field) => data[field] !== undefined)) {
            throw new APIError("FORBIDDEN", { message: "You cannot change your role or subscription" });
          }
        },
      },
    },
  },
});
