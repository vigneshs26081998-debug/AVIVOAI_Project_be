import cors from "cors";
import type { NextFunction, Request, Response } from "express";
import express from "express";
import { env } from "./config/env";
import { verifyDatabaseConnection } from "./db/pool";
import usersRouter from "./routes/users";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/users", usersRouter);

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- express needs 4 args to detect error handler
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[Error]", error);

  if (error instanceof Error) {
    return res.status(500).json({ message: error.message });
  }

  return res.status(500).json({ message: "Unexpected error" });
});

const bootstrap = async () => {
  try {
    await verifyDatabaseConnection();
    app.listen(env.port, () => {
      console.log(`API server ready on port ${env.port}`);
    });
  } catch (error) {
    console.error("Unable to start server, database connection failed");
    console.error(error);
    process.exit(1);
  }
};

void bootstrap();
