import ErrorHandler from "../utils/ErrorHandler";
import { Request, Response, NextFunction } from "express"

const ErrorHandlerMiddleware = (err: any, req: Request, res: Response, next: NextFunction) => {
    err.statusCode = err.statusCode || 500;
    err.message = err.message || "Internal Server Error";

    //wrong mongoDB id error
    if (err.name === "CastError") {
        const message = `Resource not found - ${err.path}`;
        err = new ErrorHandler(message, 400)
    }
    //Duplicate key error
    if (err.code === 11000) {
        const message = `Duplicate - ${Object.keys(err.keyValue)} entered`;
        err = new ErrorHandler(message, 400)
    }
    //wrong jwt error
    if (err.code === "JsonWebTokenError") {
        const message = `Json Web Token Is Invalid`;
        err = new ErrorHandler(message, 400)
    }
    //jwt expired error
    if (err.code === "TokenExpiredError") {
        const message = `Json Web Token Is Expired`;
        err = new ErrorHandler(message, 400)
    }

    console.log(err);

    res.status(err.statusCode).json({
        success: false,
        message: err.message
    })
}
export default ErrorHandlerMiddleware