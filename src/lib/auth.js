import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";


const globalForMongo = globalThis;
const client = globalForMongo._pizzaMongoClient ?? new MongoClient(process.env.MONGODB_URI);
if (process.env.NODE_ENV !== "production") globalForMongo._pizzaMongoClient = client;

const db = client.db(process.env.DB_NAME || undefined);


export const usersCollection = db.collection("users");


const SELF_SERVICE_ROLES = ["vendor", "customer"];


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
      update: {
        
        before: async (data) => {
        const { role, roleSelected, isBlocked, subscriptionPlan, subscriptionExpiresAt, ...safe } = data;
          return { data: safe };
        },
      },
    },
  },
 },
});