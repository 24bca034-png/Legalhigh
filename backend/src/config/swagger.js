const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'LEGALHIGH Order & Invoice Management API',
    version: '1.0.0',
    description: 'REST API for Legalhigh Corporate Law Firm Order, GST Invoice, and Refund Management.',
  },
  servers: [{ url: 'http://localhost:5000', description: 'Local Development' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  paths: {
    '/health': { get: { summary: 'Health Check', responses: { 200: { description: 'OK' } } } },
    '/api/auth/register': { post: { summary: 'Register customer', responses: { 201: { description: 'Created' } } } },
    '/api/auth/login': { post: { summary: 'Login user', responses: { 200: { description: 'OK' } } } },
    '/api/auth/me': { get: { summary: 'Get current user', security: [{ bearerAuth: [] }], responses: { 200: { description: 'OK' } } } },
    '/api/products': { get: { summary: 'List products', responses: { 200: { description: 'OK' } } } },
    '/api/cart': { get: { summary: 'Get cart', security: [{ bearerAuth: [] }], responses: { 200: { description: 'OK' } } } },
    '/api/orders': { get: { summary: 'List orders', security: [{ bearerAuth: [] }], responses: { 200: { description: 'OK' } } } },
    '/api/invoices': { get: { summary: 'List invoices', security: [{ bearerAuth: [] }], responses: { 200: { description: 'OK' } } } },
    '/api/refunds': { get: { summary: 'List refunds', security: [{ bearerAuth: [] }], responses: { 200: { description: 'OK' } } } },
    '/api/admin/dashboard': { get: { summary: 'Admin dashboard stats', security: [{ bearerAuth: [] }], responses: { 200: { description: 'OK' } } } },
  },
};

module.exports = swaggerDocument;
