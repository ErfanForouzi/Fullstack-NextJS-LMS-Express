import mongoose from "mongoose";

const dbUrl:string = `mongodb://${process.env.MONGODB_HOST}:${process.env.MONGODB_PORT}/${process.env.MONGODB_NAME}`;

const connectToDB = async ()=>{
    try {
        await mongoose.connect(dbUrl).then((data:any)=>{
            console.log(`Database connected to ${data.connection.host}`);
        })
    } catch (error:any) {
        setTimeout(connectToDB,5000)
    }
}
export default connectToDB;