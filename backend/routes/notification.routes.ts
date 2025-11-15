import express from "express";
import { getNotifications, removeNotifications, updateNotifications } from "../controllers/notification.controller";
import { authorizeRoles, isAuthenticated } from "../middleware/auth";

const router = express.Router()

router.get('/notifications',isAuthenticated,authorizeRoles('admin'),getNotifications); 
router.put('/notifications/:id',isAuthenticated,authorizeRoles('admin'),updateNotifications); 
router.delete('/notifications/:id',isAuthenticated,authorizeRoles('admin'),removeNotifications); 


export default router;