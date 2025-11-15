import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import ErrorHandlerMiddleware from "./middleware/error";
import userRouter from "./routes/user.route";
import courseRouter from "./routes/course.routes";
import orderRouter from "./routes/order.routes";
import notificationRouter from "./routes/notification.routes";
import analyticsRouter from "./routes/analytics.routes";
import layoutRouter from "./routes/layout.routes";

export const app = express()

//body-parser
app.use(express.json())
//cookie-parser
app.use(cookieParser())
//cors
app.use(cors())


//routes
app.use('/api/v1',userRouter)
app.use('/api/v1',courseRouter)
app.use('/api/v1',orderRouter)
app.use('/api/v1',notificationRouter)
app.use('/api/v1',analyticsRouter)
app.use('/api/v1',layoutRouter)

app.get("/", (req: Request, res: Response, next: NextFunction) => {
     res.status(200).json({
        message: "Successfully test"
    })
})
app.get("/test", (req: Request, res: Response, next: NextFunction) => {
     res.status(200).json({
        message: "Successfully test"
    })
})
app.all(/^.*$/, (req: Request, res: Response, next: NextFunction) => {
    const err = new Error(`Route ${req.originalUrl} not found`) as any;
    err.statusCode = 404;
    next(err)
})
app.use(ErrorHandlerMiddleware)