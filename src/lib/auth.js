import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

// Reuse one connection during hot reload in development
const globalForMongo = globalThis;
const client = globalForMongo._pizzaMongoClient ?? new MongoClient(process.env.MONGODB_URI);
if (process.env.NODE_ENV !== "production") globalForMongo._pizzaMongoClient = client;

const db = client.db(process.env.DB_NAME || undefined);

// Only these roles can be chosen on the public sign up form. "admin" is never allowed here.
const SELF_SERVICE_ROLES = ["vendor", "customer"];

export const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [process.env.BETTER_AUTH_URL].filter(Boolean),

  user: {
    modelName: "users", // matches the "users" collection used by the Express server
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "customer", input: true },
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
        // Runs on every new account (email or Google)
        before: async (user) => ({
          data: {
            ...user,
            role: SELF_SERVICE_ROLES.includes(user.role) ? user.role : "customer",
            isBlocked: false,
            subscriptionPlan: "free",
          },
        }),
      },
      update: {
        // Profile updates can never touch role, blocked state or subscription
        before: async (data) => {
          const { role, isBlocked, subscriptionPlan, subscriptionExpiresAt, ...safe } = data;
          return { data: safe };
        },
      },
    },
  },
});