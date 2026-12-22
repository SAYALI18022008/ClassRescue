import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import appRoutes from './routes/app.js';

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:5174,http://localhost:5175').split(',').map(x => x.trim());
app.use(cors({ origin(origin, callback) {
  if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') return callback(null, true);
  return callback(new Error('This frontend origin is not allowed by the API.'));
} }));
app.use(express.json({ limit: '1mb' }));
app.get('/health', (_, res) => res.json({ status: 'ok', service: 'ClassRescue API', storage: 'local-json-files' }));
app.use('/api/auth', authRoutes);
app.use('/api', appRoutes);

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`ClassRescue API running on ${port} (JSON file storage)`));
