import mongoose,{Schema,Document, Model} from "mongoose";

export interface IOrder extends Document{
    courseId:mongoose.Types.ObjectId,
    userId:string,
    payment_info:object,
}


const orderSchema = new Schema<IOrder>({
    courseId:{
        type:mongoose.Schema.Types.ObjectId,
        required:true,
        ref:"Course"
    },
    userId:{
        type:String,
        required:true
    },
    payment_info:{
        type:Object,
    },
},{timestamps:true})

const OrderModel:Model<IOrder> = mongoose.model("Order",orderSchema);
export default OrderModel


