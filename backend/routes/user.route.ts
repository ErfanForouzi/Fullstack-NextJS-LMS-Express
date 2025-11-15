import express from "express";
import { activateUser, deleteUser, getAllUsers, getUserInfo, loginUser, logoutUser, registrationUser, socialAuth, updateProfilePicture, updateUserInfo, updateUserPassword, updateUserRole } from "../controllers/user.controller";
import { authorizeRoles, isAuthenticated, updateAccessToken } from "../middleware/auth";

const router = express.Router()

router.post('/registration',registrationUser);
router.post('/activate-user',activateUser);
router.post('/login',loginUser);
router.get('/logout',isAuthenticated,logoutUser);
router.get('/refreshtoken',updateAccessToken);
router.get('/me',isAuthenticated,getUserInfo);
router.post('/social-auth',socialAuth);
router.put('/update-user-info',isAuthenticated,updateUserInfo);
router.put('/update-user-password',isAuthenticated,updateUserPassword);
router.put('/update-user-avatar',isAuthenticated,updateProfilePicture);
router.get('/get-users',isAuthenticated,authorizeRoles('admin'),getAllUsers);
router.put('/update-user',isAuthenticated,authorizeRoles('admin'),updateUserRole);
router.delete('/delete-user/:id',isAuthenticated,authorizeRoles('admin'),deleteUser);

export default router;