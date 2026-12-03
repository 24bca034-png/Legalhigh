const dotenv = require('dotenv');

dotenv.config();

module.exports = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET || 'legalhigh_dev_jwt_secret_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  seller: {
    name: process.env.SELLER_NAME || 'LEGALHIGH Corporate Law Firm',
    gstin: process.env.SELLER_GSTIN || 'CONFIGURABLE_GSTIN',
    stateCode: process.env.SELLER_STATE_CODE || '27',
    stateName: process.env.SELLER_STATE_NAME || 'Maharashtra',
    address: process.env.SELLER_ADDRESS || 'Legalhigh Chambers, Mumbai, Maharashtra',
  },
  invoicePrefix: process.env.INVOICE_PREFIX || 'LGL',
};
