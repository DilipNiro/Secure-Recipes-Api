import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import recipeRoutes from './routes/recipes.routes.js';
import ingredientRoutes from './routes/ingredients.routes.js';
import { errorHandler } from './middlewares/error.js';

const app = express();
const PORT = process.env.PORT || 4000;

// Sécurité & parsing
app.use(helmet());
app.use(express.json());
app.use(morgan('dev'));

// CORS strict (liste d’origines autorisées)
const allowed = (process.env.CORS_ORIGINS || '').split(',').filter(Boolean);
app.use(cors({ origin: allowed.length ? allowed : ['http://localhost:5173'], credentials: true }));

// Rate limiting (global)
app.use(rateLimit({ windowMs: 60_000, max: 100 }));

// Route santé
app.get('/api/status', (_, res) => res.json({ status: 'ok' }));

// Routes
app.use('/api/auth', authRoutes);

// limiter ciblé sur /auth/login
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60_000, max: 10 }));

app.use('/api/recipes', recipeRoutes);
app.use('/api/ingredients', ingredientRoutes);

// Middleware d’erreurs centralisé
app.use(errorHandler);

// DB + start
connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`🚀 API démarrée sur le port ${PORT}`));
  })
  .catch((error) => {
    console.error('❌ Impossible de démarrer le serveur:', error.message);
    process.exit(1);
  });
