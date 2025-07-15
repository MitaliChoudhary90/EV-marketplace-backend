import { Router } from 'express';
import { userController } from '../controllers/user.controller.js'; // ✅ named import
import { validate } from '../middlewares/validate.middleware.js';
import { createUserSchema, updateUserSchema } from '../validators/index.js';

const router = Router();

// Public routes
router.post('/register', validate(createUserSchema), userController.createUser);
router.post('/login', userController.loginUser); 

// Protected/Admin routes
router.get('/', userController.getUsers);
router.get('/:id', userController.getUser);
router.put('/:id', validate(updateUserSchema), userController.updateUser);
router.delete('/:id', userController.deleteUser);

export default router;
