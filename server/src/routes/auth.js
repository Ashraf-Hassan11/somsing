import express from 'express';
import * as authController from '../controllers/authController.js';
import { validateRequest } from '../middleware/validation.js';
import { registerSchema, loginSchema } from '../validation/userSchemas.js';

const router = express.Router();

router.post('/register', validateRequest(registerSchema, 'body'), authController.register);
router.post('/login', validateRequest(loginSchema, 'body'), authController.login);

export default router;
