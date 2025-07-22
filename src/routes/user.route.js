import { Router } from 'express';
import { userController } from '../controllers/user.controller.js'; // ✅ named import
import { validate } from '../middlewares/validate.middleware.js';
import { createUserSchema, updateUserSchema } from '../validators/index.js';
import { userValidate, requireRole } from '../middlewares/auth.middleware.js';
const router = Router();
// requireRole(['admin'])
// Public routes
router.post('/register', validate(createUserSchema), userController.createUser);
router.post('/login', userController.loginUser); 



// Protected/Admin routes
router.get('/', userController.getUsers);
router.get('/:id', userController.getUser);
router.put('/:id', validate(updateUserSchema), userController.updateUser);
router.delete('/:id', userController.deleteUser);

router.post('/create-sub-admin', userValidate, requireRole(['admin']), userController.createSubAdmin);
router.get('/login-history',userValidate, requireRole(['admin']) , userController.getLoginHistory);
router.get('/me', userValidate, userController.getCurrentUser);

export default router;
