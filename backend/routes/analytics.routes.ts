import express from "express";
import { getCourseAnalytics, getOrderAnalytics, getUserAnalytics } from "../controllers/analytics.controller";
import { authorizeRoles, isAuthenticated } from "../middleware/auth";

const router = express.Router()

router.get('/get-users-analytics', isAuthenticated, authorizeRoles('admin'), getUserAnalytics);
router.get('/get-orders-analytics', isAuthenticated, authorizeRoles('admin'), getOrderAnalytics);
router.get('/get-courses-analytics', isAuthenticated, authorizeRoles('admin'), getCourseAnalytics);

export default router;