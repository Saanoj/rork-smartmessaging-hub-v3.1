import { Hono } from "hono";
import { trpcServer } from "@hono/trpc-server";
import { cors } from "hono/cors";
import { appRouter } from "./trpc/app-router";
import { createContext } from "./trpc/create-context";

// app will be mounted at /api
const app = new Hono();

// Enable CORS for all routes
app.use("*", cors());

// Mount tRPC router at /trpc
app.use(
  "/trpc/*",
  trpcServer({
    endpoint: "/api/trpc",
    router: appRouter,
    createContext,
  })
);

// Simple health check endpoint
app.get("/", (c) => {
  return c.json({ status: "ok", message: "API is running" });
});

// Debug endpoint to check environment variables
app.get("/debug/env", (c) => {
  return c.json({
    hasHostawayAccountId: !!process.env.HOSTAWAY_ACCOUNT_ID,
    hasHostawayApiKey: !!process.env.HOSTAWAY_API_KEY,
    accountId: process.env.HOSTAWAY_ACCOUNT_ID,
    apiKeyLength: process.env.HOSTAWAY_API_KEY?.length || 0,
    allHostawayKeys: Object.keys(process.env).filter(key => key.startsWith('HOSTAWAY')),
    nodeEnv: process.env.NODE_ENV,
  });
});

export default app;