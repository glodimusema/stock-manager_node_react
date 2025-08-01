import { Router } from 'express';
import {
  getAllClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
} from '../controllers/client.controller';
import authMiddleware from '../middlewares/auth.middleware';

const router = Router();

router.get('/', getAllClients);             // Accessible via: GET /clients
router.get('/:id', getClientById);          // Accessible via: GET /clients/:id
router.post('/', authMiddleware, createClient);  // Accessible via: POST /clients
router.put('/:id', authMiddleware, updateClient); // Accessible via: PUT /clients/:id
router.delete('/:id', authMiddleware, deleteClient); // Accessible via: DELETE /clients/:id

export default router;
