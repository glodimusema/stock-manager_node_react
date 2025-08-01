import { Router } from 'express';
import {
  getAllProducts,
  getProductById,
  getProductDate,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/product.controller';
import authMiddleware from '../middlewares/auth.middleware';

const router = Router();

//getProductDate

router.get('/', getAllProducts);
// Route spécifique pour filtrer par date
router.get('/filter', getProductDate);
router.get('/:id', getProductById);
router.post('/', authMiddleware, createProduct);
router.put('/:id', authMiddleware, updateProduct);
router.delete('/:id', authMiddleware, deleteProduct);

export default router;
