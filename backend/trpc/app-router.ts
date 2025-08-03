import { createTRPCRouter } from "./create-context";
import hiRoute from "./routes/example/hi/route";
import testConnectionRoute from "./routes/hostaway/test/route";
import conversationsRouter from "./routes/hostaway/conversations/route";
import guestsRouter from "./routes/hostaway/guests/route";
import reservationsRouter from "./routes/hostaway/reservations/route";

export const appRouter = createTRPCRouter({
  example: createTRPCRouter({
    hi: hiRoute,
  }),
  hostaway: createTRPCRouter({
    test: testConnectionRoute,
    conversations: conversationsRouter,
    guests: guestsRouter,
    reservations: reservationsRouter,
  }),
});

export type AppRouter = typeof appRouter;