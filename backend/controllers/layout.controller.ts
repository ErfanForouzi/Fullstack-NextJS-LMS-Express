import {Request,Response,NextFunction} from "express"
import CatchAsyncError from "../middleware/catchAsyncErrors";
import ErrorHandler from "../utils/ErrorHandler";
import cloudinary from "cloudinary"
import LayoutModel from "../models/layout.model";

export const createLayout = CatchAsyncError(async(req:Request,res:Response,next:NextFunction)=>{
     try {
        const {type} = req.body;
        const isTypeExists = await LayoutModel.findOne({type});
        if(isTypeExists){
            return next(new ErrorHandler(`${type} already exists`,400))
        }
        if(type === "Banner"){
            const {image,title,subTitle} = req.body;
            const myCloud = await cloudinary.v2.uploader.upload(image,{
                folder:"layout"
            })

            const banner = {
                image:{
                    public_id:myCloud.public_id,
                    url:myCloud.secure_url
                },
                title,
                subTitle
            }
            await LayoutModel.create(banner)
            
        }      
        if(type === "FAQ"){
            const {faqs} = req.body;
            const faqItems = await Promise.all(
                faqs.map((faq:any)=>{
                    return {
                        question:faq.question,
                        answer:faq.answer,
                    }
                })
            )
            await LayoutModel.create({type:"FAQ",faqs:faqItems})
        }      
        if(type === "Categories"){
            const {categories} = req.body;
            const categoryItems = await Promise.all(
                categories.map((category:any)=>{
                    return {
                        title:category.title,
                    }
                })
            )
            await LayoutModel.create({type:"Categories",categories:categoryItems})
        } 
        return res.status(200).json({
            success:true,
            message:`${type} was created successfully`
           })      
     } catch (error:any) {
        return next(new ErrorHandler(error.message,500))
    }
})
export const editLayout = CatchAsyncError(async(req:Request,res:Response,next:NextFunction)=>{
    try {
       const {type} = req.body;
      
       if(type === "Banner"){
        const bannerData:any = await LayoutModel.findOne({type:"Banner"});
           const {image,title,subTitle} = req.body;
           if(bannerData){
            await cloudinary.v2.uploader.destroy(bannerData.image.public_id)
           }
           const myCloud = await cloudinary.v2.uploader.upload(image,{
               folder:"layout"
           })

           const banner = {
               image:{
                   public_id:myCloud.public_id,
                   url:myCloud.secure_url
               },
               title,
               subTitle
           }
           await LayoutModel.findByIdAndUpdate(bannerData?._id,{banner})
           
       }      
       if(type === "FAQ"){
           const {faqs} = req.body;
           const prevFaqItem = await LayoutModel.findOne({type:"FAQ"});
           const faqItems = await Promise.all(
               faqs.map((faq:any)=>{
                   return {
                       question:faq.question,
                       answer:faq.answer,
                   }
               })
           )
           await LayoutModel.findByIdAndUpdate(prevFaqItem?._id,{type:"FAQ",faqs:faqItems})
       }      
       if(type === "Categories"){
           const {categories} = req.body;
           const prevCategoryItems = await LayoutModel.findOne({type:"Categories"});
           const categoryItems = await Promise.all(
               categories.map((category:any)=>{
                   return {
                       title:category.title,
                   }
               })
           )
           await LayoutModel.findByIdAndUpdate(prevCategoryItems?._id,{type:"Categories",categories:categoryItems})
       }
       return res.status(200).json({
        success:true,
        message:`${type} was editted successfully`
       })      
    } catch (error:any) {
       return next(new ErrorHandler(error.message,500))
   }
})
export const getLayoutByType = CatchAsyncError(async(req:Request,res:Response,next:NextFunction)=>{
    try {
       const {type} = req.body;
       const layout = await LayoutModel.findOne({type});
       if(!layout){
           return next(new ErrorHandler('layout not found',404))
    }
       return res.status(200).json({
        success:true,
         layout
    })      
    } catch (error:any) {
       return next(new ErrorHandler(error.message,500))
   }
})