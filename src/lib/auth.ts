import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";

function requireEnvironmentVariable(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`The ${name} environment variable is required for authentication.`);
  }

  return value;
}

const mongoGlobal = globalThis as typeof globalThis & {
  studioSpaceMongoClient?: MongoClient;
};

const client =
  mongoGlobal.studioSpaceMongoClient ??
  new MongoClient(requireEnvironmentVariable("MONGODB_URI"));

mongoGlobal.studioSpaceMongoClient = client;

const db = client.db();

export const auth = betterAuth({
  baseURL: requireEnvironmentVariable("BETTER_AUTH_URL"),
  secret: requireEnvironmentVariable("BETTER_AUTH_SECRET"),
  database: mongodbAdapter(db),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: false,
  },
  socialProviders: {
    google: {
      clientId: requireEnvironmentVariable("GOOGLE_CLIENT_ID"),
      clientSecret: requireEnvironmentVariable("GOOGLE_CLIENT_SECRET"),
    },
  },
});
