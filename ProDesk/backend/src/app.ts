
import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.routes.js';
import profileRoutes from './routes/profile.routes.js';
import metadataRoutes from './routes/metadata.routes.js';

import {
  authenticate,
  authorize,
} from './middlewares/auth.middleware.js';
import beatRoutes from './routes/beat.routes.js';
import orderRoutes from "./routes/order.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import downloadRoutes from "./routes/download.routes.js";
import customOrderRoutes from "./routes/custom-order.routes.js";
import artistDashboardRoutes from "./routes/artist-dashboard.routes.js";
import producerDashboardRoutes from "./routes/producer-dashboard.routes.js";
import featuredProducerRoutes from "./routes/featured-producer.routes.js";
import { STORAGE_PATHS } from "./config/storage.js";
import producersRoutes from "./routes/producers.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import reviewRoutes from "./routes/review.routes.js";
import favoriteRoutes from "./routes/favorite.routes.js";
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
// Public beat previews
app.use(
  "/uploads/beats/previews",
  express.static(STORAGE_PATHS.beatPreviews, {
    index: false,
  }),
);
// Health Check
app.get('/api/health', (_req, res) => {
  res.json({
    message: 'ProDesk Backend is running!',
  });
});

// Authentication
app.get('/api/auth/me', authenticate, (_req, res) => {
  res.json({
    message: 'احراز هویت موفق بود.',
    user: res.locals.auth,
  });
});

// Artist Dashboard


// Producer Dashboard


// Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/metadata', metadataRoutes);
app.use('/api/beats', beatRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/downloads", downloadRoutes);
app.use("/api/custom-orders", customOrderRoutes);
app.use("/api/artist", artistDashboardRoutes);
app.use("/api/producer", producerDashboardRoutes);
app.use("/api/featured-producers", featuredProducerRoutes);
app.use("/api/producers", producersRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/favorites", favoriteRoutes);
export default app;
