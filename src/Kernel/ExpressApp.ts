import express, { type Express } from 'express';
import { AppError } from './Exception/AppError.ts';
import router from './Router.ts';
import errorHandler from './Middleware/ErrorHandler.ts';

const app: Express = express();

app.use(express.json({ limit: '1mb' }));
app.use('/api/v1', router);

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    time: new Date().toISOString(),
  });
});

app.use((req, res, next) => {
  next(new AppError('not-found'));
});

app.use(errorHandler);

export default app;
