import express from 'express';
import { connectDB } from './config/db.js';
import { logger } from './utils/logger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/requestLogger.js';

import authRoutes from './routes/authRoutes.js'
import productsRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import agentRoutes from './routes/agentRoutes.js';

const app = express();
app.use(express.json());
app.use(requestLogger);

process.loadEnvFile();

app.use('/api/auth', authRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/orders', orderRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/agent', agentRoutes)

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    connectDB();
    console.log(`App started on port ${PORT}`)
    logger.info(`App started on port ${PORT}`)
});