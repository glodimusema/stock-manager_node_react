import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pino from 'pino';
import pinoHttp from 'pino-http';
import { PrismaClient } from '@prisma/client';
import errorMiddleware from './middlewares/error.middleware';

// Import du routeur centralisé
import routes from './routes/index.routes';

// Charger les variables d'environnement
dotenv.config();

// Initialisation
const app: Application = express();
const logger = pino({ level: process.env.NODE_ENV === 'production' ? 'info' : 'debug' });
const prisma = new PrismaClient();

// Middlewares de base
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  })
);

// Logger HTTP
app.use(pinoHttp({ logger }));

// Route de test simple
app.get('/', async (req: Request, res: Response) => {
  res.json({ success: true, message: 'API Stock Manager OK 🚀' });
});

// Utilisation du routeur centralisé, préfixé par /api
app.use('/api', routes);

// Middleware d'erreurs (toujours en dernier)
app.use(errorMiddleware);

export default app;
