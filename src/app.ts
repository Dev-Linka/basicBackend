import express, { Request, Response, NextFunction } from "express";
import cors from "cors"
import authRouter from "./routes/v1/auth"
import tokenRouter from "./routes/v1/token"
import cookieParser from 'cookie-parser';
import sessionsRouter from "./routes/v1/sessions";
import dishesRouter from "./routes/v1/dishes";


const app = express();
app.use(cookieParser());

// accept request from any website
app.use(
  cors({
    origin: "http://localhost:8081",
    credentials: true,
  })
);
app.use(express.json());

//use this file for the api
app.use("/api/v1/auth", authRouter)
app.use("/api/v1/token", tokenRouter)
app.use("/api/v1/sessions", sessionsRouter)
app.use("/api/v1/dishes", dishesRouter)

//basic root to see if it works
app.get("/", (_req : Request, res: Response) => {
    res.status(200).json({
        message: "The api is responding"
    })
})

// Basic error handler to ensure JSON responses
app.use(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  (err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err?.status || 500;
    const message = err?.message || "Internal server error";
    res.status(status).json({ message });
  }
);

export default app;
