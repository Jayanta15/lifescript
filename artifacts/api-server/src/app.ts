import fs from "node:fs";
import path from "node:path";
import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

app.set("trust proxy", 1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

// On standalone hosts (Docker, Render, Railway, Fly.io, VPS), serve the built SPA from the same server.
const staticCandidates = [
  process.env.STATIC_DIR,
  path.resolve(process.cwd(), "artifacts/script-rewriter/dist/public"),
  path.resolve(process.cwd(), "../script-rewriter/dist/public"),
].filter((p): p is string => Boolean(p));

const publicDir = staticCandidates.find((dir) =>
  fs.existsSync(path.join(dir, "index.html")),
);

if (publicDir) {
  app.use(express.static(publicDir));
  app.get(/^\/(?!api(?:\/|$)).*/, (_req, res) => {
    res.sendFile(path.join(publicDir, "index.html"));
  });
}

export default app;
