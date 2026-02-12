import express, { Request, Response } from "express";
import cors from "cors"
import authRouter from "./routes/v1/auth"
import cookieParser from 'cookie-parser';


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

//basic root to see if it works
app.get("/", (_req : Request, res: Response) => {
    res.status(200).json({
        message: "ok"
    })
})

//used to translate in readable NEED IT
app.use(express.json());

export default app;
