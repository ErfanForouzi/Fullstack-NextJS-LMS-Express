// import {Redis} from "ioredis";
// import "dotenv/config";

// const redisClient = ()=>{
//     if(process.env.REDIS_URL){
//         console.log('Redis Connected');
//         return process.env.REDIS_URL
//     }
//     throw new Error("Redis connection failed")
// }
// export const redis = new Redis(redisClient())


import {Redis} from "ioredis";
import "dotenv/config";

const redis = new Redis({
    host:"localhost",
    port:6376
})

redis.on("connect",()=>{
    console.log('Redis Connected');
})
redis.on("error",(err)=>{
    console.log(err);
    console.log('Redis Errir');
})
export default redis