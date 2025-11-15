import "dotenv/config";
import { Response } from "express";
import { IUser } from "../models/user.model";
import redis from "./redis";

interface ITokenOptions {
    expires: Date,
    maxAge: number,
    httpOnly: boolean,
    sameSite: "strict" | "lax" | "none" | undefined,
    secure?: boolean
}
export const accessTokenExpire = parseInt(process.env.ACCESS_TOKEN_EXPIRES || "300", 10);
export const refreshTokenExpire = parseInt(process.env.REFRESH_TOKEN_EXPIRES || "1200", 10);

export const accessTokenOptions: ITokenOptions = {
    expires: new Date(Date.now() + accessTokenExpire * 60 * 60 * 1000),
    httpOnly: true,
    maxAge: accessTokenExpire * 60 * 60 * 1000,
    sameSite: "lax",
}
export const refreshTokenOptions: ITokenOptions = {
    expires: new Date(Date.now() + refreshTokenExpire * 24 * 60 * 60 * 1000),
    httpOnly: true,
    maxAge: refreshTokenExpire * 24 * 60 * 60 * 1000,
    sameSite: "lax",
}
export const sendToken = (user: IUser, statusCode: number, res: Response) => {
    const accessToken = user.SignAccessToken();
    const refreshToken = user.SignRefreshToken();

    //redis
    redis.set(user._id, JSON.stringify(user) as any)

   
    if (process.env.NODE_ENV === "production") {
        accessTokenOptions.secure = true
    }
    res.cookie("access_token", accessToken, accessTokenOptions);
    res.cookie("refresh_token", refreshToken, refreshTokenOptions);

    res.status(statusCode).json({
        success: true,
        user,
        accessToken
    })
}