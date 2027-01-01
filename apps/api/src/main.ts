import dotenv from "dotenv";
import { buildApp } from "./app.js";

dotenv.config({ path: new URL("../../../.env", import.meta.url) });

const app = buildApp();

try {
  await app.listen({
    host: process.env.API_HOST ?? "0.0.0.0",
    port: Number(process.env.API_PORT ?? 3000)
  });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
