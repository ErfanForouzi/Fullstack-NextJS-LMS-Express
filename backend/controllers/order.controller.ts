import { Request, Response, NextFunction } from "express"
import CatchAsyncError from "../middleware/catchAsyncErrors"
import ErrorHandler from "../utils/ErrorHandler"
import OrderModel, { IOrder } from "../models/order.model"
import { isValidObjectId } from "mongoose"
import userModel from "../models/user.model"
import CourseModel from "../models/course.model"
import { getAllOrdersService, newOrder } from "../services/order.service"
import path from "path"
import ejs from "ejs"
import sendMail from "../utils/sendMail"
import NotificationModel from "../models/notification.mode"


export const createOrder = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { courseId, payment_info } = req.body as IOrder;
        if (!isValidObjectId(courseId)) {
            return next(new ErrorHandler('Invalid id', 400))
        }
        const user = await userModel.findById(req.user?._id);
        if (!user) {
            return next(new ErrorHandler('User Not Found', 404))
        }
        const courseExistInUser = user?.courses.some((course) => course.courseId === courseId)
        if (courseExistInUser) {
            return next(new ErrorHandler('You have already purchased this course', 400))
        }
        const course = await CourseModel.findById(courseId);
        if (!course) {
            return next(new ErrorHandler('Course Not Found', 404))
        }
        const data: any = {
            courseId: course._id,
            userId: user._id,
            payment_info
        }
        const mailData: any = {
            order: {
                name: course.name,
                price: course.price,
                date: new Date().toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                })
            }
        }
        const html = await ejs.renderFile(path.join(__dirname, '../mails/order-confirmation.ejs'), { order: mailData })
        try {
            if (user) {
                await sendMail({
                    email: user.email,
                    subject: "Order Confirmation",
                    template: "order-confirmation.ejs",
                    data: mailData
                })
            }
        } catch (error: any) {

            return next(new ErrorHandler(error.message, 500))
        }

        user?.courses.push({ courseId: course?._id as string })
        await user.save();

        await NotificationModel.create({
            userId: user._id,
            title: "New Order",
            message: `You have new order from ${course.name}`
        })
    course.purchased = (course.purchased ?? 0) + 1;
    
        await course.save()
        newOrder(data, res, next)

    } catch (error: any) {
        return next(new ErrorHandler(error.message, 500))
    }
})

export const getUserOrder = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const orders = await OrderModel.findOne({ userId: req.user?._id }).populate("courseId");
        return res.status(200).json({
            orders
        })
    } catch (error: any) {
        return next(new ErrorHandler(error.message, 500))
    }
})


//get all courses 
export const getAllOrders = CatchAsyncError(async(req:Request,res:Response,next:NextFunction)=>{
    try {
        getAllOrdersService(res);

    } catch (error:any) {
        return next(new ErrorHandler(error.message,500))
    }
})