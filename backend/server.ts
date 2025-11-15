import { app } from "./app";
import "dotenv/config";
import connectToDB from "./utils/db";
import cloudinary  from "cloudinary"

//cloudinary config
cloudinary.v2.config({
    cloud_name:process.env.CLOUD_NAME,
    api_key:process.env.CLOUD_API_KEY,
    api_secret:process.env.CLOUD_SECRET_KEY
})



// create server
app.listen(process.env.PORT,()=>{
    console.log(`Server running on port ${process.env.PORT}`);
    connectToDB()
})
