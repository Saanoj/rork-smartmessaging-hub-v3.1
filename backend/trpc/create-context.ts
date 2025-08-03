import { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";
import { initTRPC } from "@trpc/server";
import superjson from "superjson";

export interface HostawayConfig {
  accountId: string;
  apiKey: string;
  accessToken?: string;
}

// Context creation function
export const createContext = async (opts: FetchCreateContextFnOptions) => {
  // Debug environment variables
  const accountId = process.env.HOSTAWAY_ACCOUNT_ID?.trim() || '64088';
  const apiKey = process.env.HOSTAWAY_API_KEY?.trim() || 'e93796785bff5e2c84a2f6e4b9fc1c17183db81aece5529f01a3af392f07556f';
  
  console.log('🔧 Environment variables check:', {
    hasAccountId: !!accountId,
    hasApiKey: !!apiKey,
    accountId: accountId,
    apiKeyLength: apiKey?.length || 0,
    allEnvKeys: Object.keys(process.env).filter(key => key.startsWith('HOSTAWAY')),
    processEnvKeys: Object.keys(process.env).length,
    rawAccountId: process.env.HOSTAWAY_ACCOUNT_ID,
    rawApiKey: process.env.HOSTAWAY_API_KEY?.substring(0, 10) + '...'
  });
  
  return {
    req: opts.req,
    hostaway: {
      accountId,
      apiKey,
    } as HostawayConfig,
    // You can add more context items here like database connections, auth, etc.
  };
};

export type Context = Awaited<ReturnType<typeof createContext>>;

// Initialize tRPC
const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure;