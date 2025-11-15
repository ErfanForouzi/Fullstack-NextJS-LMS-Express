import cloudinary from "cloudinary";
import ejs from "ejs";
import { NextFunction, Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import path from "path";
import CatchAsyncError from "../middleware/catchAsyncErrors";
import CourseModel from "../models/course.model";
import NotificationModel from "../models/notification.mode";
import { createCourse, getAllCoursesService } from "../services/course.service";
import ErrorHandler from "../utils/ErrorHandler";
import redis from "../utils/redis";
import sendMail from "../utils/sendMail";

export const uploadCourse = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const data = req.body;
        const thumbnail = data.thumbnail
        if (thumbnail) {
            const myCloud = await cloudinary.v2.uploader.upload(thumbnail, {
                folder: "courses",
            })
            data.thumbnail = {
                public_id: myCloud.public_id,
                url: myCloud.secure_url
            }
        }
        createCourse(data, res, next)
    } catch (error: any) {
        return next(new ErrorHandler(error.message, 500))
    }
})
export const editCourse = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const data = req.body;
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return next(new ErrorHandler('Invalid id', 400))
        }
        const thumbnail = data.thumbnail
        if (thumbnail) {
            await cloudinary.v2.uploader.destroy(thumbnail.public_id)
            const myCloud = await cloudinary.v2.uploader.upload(thumbnail, {
                folder: "courses",
            })
            data.thumbnail = {
                public_id: myCloud.public_id,
                url: myCloud.secure_url
            }
        }
        const course = await CourseModel.findByIdAndUpdate(id, { $set: data }, { new: true });
        return res.status(200).json({
            success: true,
            course
        })

    } catch (error: any) {
        return next(new ErrorHandler(error.message, 500))
    }
})
export const getSingleCourse = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return next(new ErrorHandler('Invalid id', 400))
        }
        const isCacheExist = await redis.get(id);
        if (isCacheExist) {
            const course = JSON.parse(isCacheExist);
            return res.status(200).json({
                success: true,
                course
            })
        } else {
            const course = await CourseModel.findById(id).select("-courseData.videoUrl -courseData.suggestion -courseData.questions -courseData.links")
            await redis.set(id, JSON.stringify(course),"EX",604776)
            return res.status(200).json({
                success: true,
                course
            })

        }

    } catch (error: any) {
        return next(new ErrorHandler(error.message, 500))
    }
})
export const getCourses = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const search = req.query.search ? String(req.query.search) : "";
        const isCacheExist = await redis.get("allCourses");
        const query: any = {};
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
                { tags: { $regex: search, $options: "i" } },
            ];
        }
        if (isCacheExist) {
            const courses = JSON.parse(isCacheExist);
            return res.status(200).json({
                success: true,
                courses
            })
        } else {
            const courses = await CourseModel.find(query).sort({ createdAt: -1 }).select("-courseData.videoUrl -courseData.suggestion -courseData.questions -courseData.links")
            return res.status(200).json({
                success: true,
                courses
            })
        }


    } catch (error: any) {
        return next(new ErrorHandler(error.message, 500))
    }
})
export const getCourseByUser = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const courses = req.user?.courses;
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return next(new ErrorHandler('Invalid course id', 400))
        }
        const courseExist = courses?.some((course: any) => course._id === id);
        if (!courseExist) {
            return next(new ErrorHandler('You are not allowed to access this course', 403))
        }
        const course = await CourseModel.findOne({ _id: id })
        const content = course?.courseData;
        return res.status(200).json({
            success: true,
            content
        })

    } catch (error: any) {
        return next(new ErrorHandler(error.message, 500))
    }
})
//add question in course
interface IAddQuestionData {
    question: string,
    courseId: string,
    contentId: string,
}

export const addQuestion = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { contentId, courseId, question } = req.body as IAddQuestionData;
        if (!isValidObjectId(contentId) || !isValidObjectId(courseId)) {
            return next(new ErrorHandler('Invalid id', 400))
        }
        const course = await CourseModel.findById(courseId);
        const courseContent = await course?.courseData.find(item => item._id == contentId);
        if (!courseContent) {
            return next(new ErrorHandler('Invalid content Id', 400))
        }
        const newQuestion: any = {
            user: req.user,
            question,
            questionReplies: []
        }
        courseContent.questions.push(newQuestion)

        await NotificationModel.create({
            userId: req.user?._id,
            title: "New Question",
            message: `You have new question from ${courseContent.title}`
        })


        await course?.save();

        return res.status(201).json({
            success: true,
            course
        })
    } catch (error: any) {
        return next(new ErrorHandler(error.message, 500))
    }
})

//add answer in course question
//add question in course
interface IAnswerToQuestionData {
    answer: string,
    courseId: string,
    contentId: string,
    questionId: string
}
export const addAnswer = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { contentId, courseId, answer, questionId } = req.body as IAnswerToQuestionData;
        if (!isValidObjectId(contentId) || !isValidObjectId(courseId)) {
            return next(new ErrorHandler('Invalid id', 400))
        }
        const course = await CourseModel.findById(courseId);
        const courseContent = await course?.courseData.find(item => item._id == contentId);
        if (!courseContent) {
            return next(new ErrorHandler('Invalid content Id', 400))
        }

        const question = await courseContent.questions.find((item: any) => item._id == questionId)
        if (!question) {
            return next(new ErrorHandler('Invalid question Id', 400))
        }
        const newAnswer: any = {
            answer,
            user: req.user
        }
        question.questionReplies?.push(newAnswer)
        await course?.save();

        if (req.user?._id === question.user._id) {
            await NotificationModel.create({
                userId: req.user?._id,
                title: "New Question Reply Recieved",
                message: `You have new question reply from ${courseContent.title}`
            })
    
        } else {
            const data = {
                name: question.user.name,
                title: courseContent.title
            }
            const html = await ejs.renderFile(path.join(__dirname, '../mails/question-reply.ejs'), data)

            try {
                await sendMail({
                    email: question.user.email,
                    subject: "Question Reply",
                    data,
                    template: "question-reply.ejs"
                })
            } catch (error: any) {

                return next(new ErrorHandler(error.message, 500))
            }
        }

        return res.status(200).json({
            success: true,
            course
        })
    } catch (error: any) {
        return next(new ErrorHandler(error.message, 500))
    }
})



//add review in course
interface IAddReviewData {
    userId: string,
    rating: number,
    review: string,
}
export const addReview = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return next(new ErrorHandler('Invalid Course Id', 400));
        }

        const userCourseList = req.user?.courses;
        const courseExist = userCourseList?.some((course: any) => course._id == id);
        if (!courseExist) {
            return next(new ErrorHandler('you are not aligible to this course', 400));
        }
        const course = await CourseModel.findById(id);
        const { rating, review } = req.body as IAddReviewData

        const reviewData: any = {
            user: req.user,
            rating,
            comment: review,
        }
        course?.reviews.push(reviewData)

        let avg = 0;
        course?.reviews.forEach((course) => {
            avg += course.rating
        })
        if (course) {
            course.ratings = avg / course.reviews.length
        }
        const notification = {
            title: "New Review Recieved",
            message: `${req.user?.name} has given a review in ${course?.name}`
        }
        await NotificationModel.create({
            userId: req.user?._id,
            title: "New Review",
            message: `You have new Review from ${course?.name}`
        })

        

        await course?.save();
        res.status(201).json({
            success: true,
            course
        })
    } catch (error: any) {
        return next(new ErrorHandler(error.message, 500))
    }
})

//add reply in review
interface IAddReplyToReview {
    comment: string,
    courseId: string,
    reviewId: string,
}
export const addReplyToReview = CatchAsyncError(async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { comment, courseId, reviewId } = req.body as IAddReplyToReview;
        if (!isValidObjectId(courseId) || !isValidObjectId(reviewId)) {
            return next(new ErrorHandler("Invalid id", 400))
        }
        const course = await CourseModel.findById(courseId);
        if (!course) {
            return next(new ErrorHandler("Course Not Found", 404))
        }
        const review = course.reviews.find((review) => review._id == reviewId);
        if (!review) {
            return next(new ErrorHandler("Review Not Found", 404))
        }
        const replyData: any = {
            user: req.user,
            comment
        }
        if (!review.commentReplies) {
            review.commentReplies = []
        }
        review.commentReplies?.push(replyData);
        await course.save();

        return res.status(200).json({
            success: true,
            course
        })
    } catch (error: any) {
        return next(new ErrorHandler(error.message, 500))
    }
})

//get all courses 
export const getAllCourses = CatchAsyncError(async(req:Request,res:Response,next:NextFunction)=>{
    try {
         getAllCoursesService(res);

    } catch (error:any) {
        return next(new ErrorHandler(error.message,500))
    }
})

//delete course (admin)
export const deleteCourse = CatchAsyncError(async(req:Request,res:Response,next:NextFunction)=>{
    try {
        const {id} = req.params;
        if(!isValidObjectId(id)){
            return next(new ErrorHandler("Invalid id",400))
        }
        const course = await CourseModel.findById(id);
        if(!course){
            return next(new ErrorHandler("Course not found",404))
        }
        await course.deleteOne({id})

        await redis.del(id);

        res.status(200).json({
            success:true,
            message:"Course deleted successfully"
        })
        
    } catch (error:any) {
        return next(new ErrorHandler(error.message,500))
    }
})