import { Request, Response, NextFunction } from "express"
import CatchAsyncError from "../middleware/catchAsyncErrors";
import ErrorHandler from "../utils/ErrorHandler";
import NotificationModel from "../models/notification.mode";
import { isValidObjectId } from "mongoose";
import cron from "node-cron";

export const getNotifications = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const notifications = await NotificationModel.find().sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            notifications
        })
    } catch (error: any) {
        return next(new ErrorHandler(error.message, 500))
    }
})
export const updateNotifications = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const notificationId = req.params.id;
        if (!isValidObjectId(notificationId)) {
            return next(new ErrorHandler('Invalid id', 400))
        }
        const notification = await NotificationModel.findById(notificationId);
        if (!notification) {
            return next(new ErrorHandler('Notification not found', 404))
        } else {
            notification.status ? notification.status = "read" : notification.status
        }
        await notification.save();
        const notifications = await NotificationModel.find().sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            notifications
        })
    } catch (error: any) {
        return next(new ErrorHandler(error.message, 500))
    }
})
export const removeNotifications = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const notificationId = req.params.id;
        if (!isValidObjectId(notificationId)) {
            return next(new ErrorHandler('Invalid id', 400))
        }
        const notification = await NotificationModel.findById(notificationId);
        if (!notification) {
            return next(new ErrorHandler('Notification not found', 404))
        }
        await notification.deleteOne();

        const notifications = await NotificationModel.find().sort({ createdAt: -1 });
        return res.status(200).json({
            success: true,
            notifications
        })
    } catch (error: any) {
        return next(new ErrorHandler(error.message, 500))
    }
})

//delete notification by admin
cron.schedule("0 0 0 * * *", async () => {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    await NotificationModel.deleteMany({ status:"read",createdAt: { $lt: thirtyDaysAgo } })

})