import express from "express";
import { createOrder, getAllOrders, getUserOrder } from "../controllers/order.controller";
import { authorizeRoles, isAuthenticated } from "../middleware/auth";

const router = express.Router()

router.post('/create-order',isAuthenticated,createOrder); 
router.get('/get-user-order',isAuthenticated,getUserOrder); 
router.get('/get-orders',isAuthenticated,authorizeRoles('admin'),getAllOrders);


export default router;