import { Router } from 'express';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  loginUser
} from '../controllers/user.controller';
import authMiddleware from '../middlewares/auth.middleware';

const router = Router();

// Routes publiques
router.post('/login', loginUser);
router.post('/', createUser);

// Routes protégées
router.get('/', authMiddleware, getAllUsers);
router.get('/:id', authMiddleware, getUserById);
router.put('/:id', authMiddleware, updateUser);
router.delete('/:id', authMiddleware, deleteUser);

export default router;
