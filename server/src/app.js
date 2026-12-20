

// ========================================================================================
/* Imports Dependencies */
// ========================================================================================
require('./models/accounts/permission.model');
require('./models/accounts/role.model');
require('./models/accounts/user.model');
const express       = require('express');
const cors          = require('cors');
const helmet        = require('helmet');
const compression   = require('compression');
const mongoSanitize = require('@exortek/express-mongo-sanitize');
const xssSanitize   = require('xss-sanitize');
const hpp           = require('hpp');
const rateLimit     = require('express-rate-limit');
const cookieParser  = require('cookie-parser');
const pinoHttp      = require('pino-http');
const { jerant }    = require('jerant');

// const env           = require('./config/env');
const logger        = require('./config/logger');

const { notFound, errorHandler }    = require('./middlewares/error.middleware');
const { doubleCsrfProtection }      = require('./config/csrf');

const app           = express();

jerant(app, {
  security: {
    schemes: {
      bearerAuth: { 
        type: "http", 
        scheme: "bearer", 
        bearerFormat: "JWT" 
      }
    },
    default: "bearerAuth"
  }
});
// ========================================================================================

const visitorRoutes     = require('./modules/visitors/visitor.routes');
const authRoutes        = require('./modules/auth/auth.routes');
const auditRoutes       = require('./modules/audit/audit.routes');
const userRoutes        = require('./modules/users/user.routes');
const cityRoutes        = require('./modules/cities/city.routes');
const serviceRoutes     = require('./modules/services/service.routes');
const categoryRoutes    = require('./modules/categories/category.routes');
const sliderRoutes      = require('./modules/sliders/slider.routes');
const supplierRoutes    = require('./modules/suppliers/supplier.routes');
const orderStatusRoutes = require('./modules/order-statuses/order-status.routes');
const settingsRoutes    = require('./modules/settings/settings.routes');
const productRoutes     = require('./modules/products/product.routes');
const offerRoutes       = require('./modules/offers/offer.routes');
const cartRoutes        = require('./modules/carts/cart.routes');
const orderRoutes       = require('./modules/orders/order.routes');
const notificationRoutes  = require('./modules/notifications/notification.routes');
const expenseTypeRoutes   = require('./modules/expense-types/expense-type.routes');
const transactionRoutes   = require('./modules/transactions/transaction.routes');
const expenseRoutes       = require('./modules/expenses/expense.routes');
const refundRoutes = require('./modules/refunds/refund.routes');
const roleRoutes = require('./modules/roles/role.routes');

// ========================================================================================
/* Security & Parsing */
// ========================================================================================
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: true, credentials: true })); 
app.use(express.json({ limit: '10kb', strict: false }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(xssSanitize());
app.use(hpp());
app.use(compression());
app.use(doubleCsrfProtection);

app.use(pinoHttp({ logger }));
// ========================================================================================



// ========================================================================================
// Global Rate Limit
// ========================================================================================
app.use('/api', rateLimit({windowMs: 15 * 60 * 1000, max: 100, standardHeaders: true, legacyHeaders: false}));
app.get('/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));
// ========================================================================================

// ========================================================================================
// Routes
// ========================================================================================
app.use('/api/v1/visitors', visitorRoutes);
app.use('/api/v1/roles', roleRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/audit-logs', auditRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/cities', cityRoutes);
app.use('/api/v1/services', serviceRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/sliders', sliderRoutes);
app.use('/api/v1/suppliers', supplierRoutes);
app.use('/api/v1/order-statuses', orderStatusRoutes);
app.use('/api/v1/settings', settingsRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/offers', offerRoutes);
app.use('/api/v1/cart', cartRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/expense-types', expenseTypeRoutes);
app.use('/api/v1/transactions', transactionRoutes);
app.use('/api/v1/expenses', expenseRoutes);
app.use('/api/v1/refunds', refundRoutes);
// ========================================================================================

// ========================================================================================
// ========================================================================================
const path = require('path');
app.use('/uploads', require('express').static(path.join(__dirname, '..', 'uploads')));
// ========================================================================================


// ========================================================================================
// ========================================================================================
app.use(notFound);
app.use(errorHandler);
module.exports = app;
// ========================================================================================
