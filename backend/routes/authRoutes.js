import express from 'express';
import AuthController from '../controllers/authController.js';
import authMiddleware from '../middlewares/authMiddlewares.js';

const router = express.Router();

//register route
router.post('/register', AuthController.register);

//login route
router.post('/login', AuthController.login);

//logout route
router.post('/logout', authMiddleware, AuthController.logout);

//profile route
router.get('/me', authMiddleware, AuthController.me);

export default router;