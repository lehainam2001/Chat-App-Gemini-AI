import "dotenv/config";
import express, { Request, Response } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import http from "http";
import passport from "passport";
import { ENV } from "./config/env.config";
import { asyncHandler } from "./middlewares/asyncHandler.middleware";
import { HTTPSTATUS } from "./config/http.config";
import { errorHandler } from "./middlewares/errorHandler.middleware";
import router from "./routes";
import connectDatabase from "./config/database.config";
import { initializeSocket } from "./lib/socket";


const app = express();
const server = http.createServer(app);

//socket

initializeSocket(server);

app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(
    cors({
        origin: ENV.FRONTEND_ORIGIN,
        credentials: true,
    })
);

app.use("/api", router);

app.use(passport.initialize());

app.get(
    "/health",
    asyncHandler(async (req: Request, res: Response) => {
        res.status(HTTPSTATUS.OK).json({
            message: "Server is healthy",
            status: "OK",
        });
    })
);

app.use(errorHandler);

server.listen(ENV.PORT, async () => {
    await connectDatabase();
    console.log(`Server running on port ${ENV.PORT} in ${ENV.NODE_ENV} mode`);
});