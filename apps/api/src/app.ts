import Fastify from "fastify";
import { healthResponseSchema } from "@stockflow/contracts";

export function buildApp() {
  const app = Fastify({ logger: true });

  app.get("/health", async () => {
    return healthResponseSchema.parse({ status: "ok" });
  });

  return app;
}
