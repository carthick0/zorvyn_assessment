// Swagger / OpenAPI 3.0 definition for the Finance Dashboard API
// Served as interactive docs at GET /api-docs when the server starts.

const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Finance Backend API',
      version: '1.0.0',
      description: 'Finance Dashboard Backend — interactive API docs',
    },
    servers: [{ url: 'http://localhost:3000', description: 'Development server' }],

    // ── security scheme ───────────────────────────────────────────────────────
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Paste the JWT token returned by /api/auth/login',
        },
      },

      // ── reusable schemas ────────────────────────────────────────────────────
      schemas: {
        // --- Auth ---
        RegisterBody: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name:     { type: 'string', example: 'Alice Smith' },
            email:    { type: 'string', format: 'email', example: 'alice@example.com' },
            password: { type: 'string', minLength: 6, example: 'secret123' },
          },
        },
        LoginBody: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email:    { type: 'string', format: 'email', example: 'alice@example.com' },
            password: { type: 'string', example: 'secret123' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
            user: {
              type: 'object',
              properties: {
                id:    { type: 'integer', example: 1 },
                name:  { type: 'string',  example: 'Alice Smith' },
                email: { type: 'string',  example: 'alice@example.com' },
                role:  { type: 'string',  example: 'analyst' },
              },
            },
          },
        },

        // --- User ---
        User: {
          type: 'object',
          properties: {
            id:        { type: 'integer',  example: 1 },
            name:      { type: 'string',   example: 'Alice Smith' },
            email:     { type: 'string',   example: 'alice@example.com' },
            role:      { type: 'string',   enum: ['admin', 'analyst', 'viewer'], example: 'analyst' },
            is_active: { type: 'boolean',  example: true },
          },
        },

        // --- Financial Record ---
        Record: {
          type: 'object',
          properties: {
            id:         { type: 'integer', example: 42 },
            amount:     { type: 'number',  example: 1500.00 },
            type:       { type: 'string',  enum: ['income', 'expense'], example: 'income' },
            category:   { type: 'string',  example: 'Salary' },
            date:       { type: 'string',  format: 'date', example: '2025-03-01' },
            notes:      { type: 'string',  example: 'March salary' },
            created_by: { type: 'integer', example: 1 },
            deleted_at: { type: 'string',  nullable: true, example: null },
          },
        },
        RecordBody: {
          type: 'object',
          required: ['amount', 'type', 'category', 'date'],
          properties: {
            amount:   { type: 'number',  example: 1500.00 },
            type:     { type: 'string',  enum: ['income', 'expense'], example: 'income' },
            category: { type: 'string',  example: 'Salary' },
            date:     { type: 'string',  format: 'date', example: '2025-03-01' },
            notes:    { type: 'string',  example: 'March salary' },
          },
        },

        // --- Generic responses ---
        Error: {
          type: 'object',
          properties: { error: { type: 'string', example: 'Unauthorized.' } },
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            page:       { type: 'integer', example: 1 },
            limit:      { type: 'integer', example: 20 },
            total:      { type: 'integer', example: 100 },
            totalPages: { type: 'integer', example: 5 },
          },
        },
      },
    },

    // ── paths (all routes, documented inline) ─────────────────────────────────
    paths: {

      // ── AUTH ────────────────────────────────────────────────────────────────
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new user',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterBody' } } },
          },
          responses: {
            201: { description: 'User created', content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } } },
            400: { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
            409: { description: 'Email already in use', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          },
        },
      },

      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login with email and password',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginBody' } } },
          },
          responses: {
            200: { description: 'JWT token returned', content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } } },
            400: { description: 'Validation error' },
            401: { description: 'Invalid credentials' },
          },
        },
      },

      // ── USERS (admin only) ──────────────────────────────────────────────────
      '/api/users': {
        get: {
          tags: ['Users'],
          summary: 'Get all users (paginated)',
          description: '**Admin only.** Returns a paginated list of all users.',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'page',  in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20 } },
          ],
          responses: {
            200: {
              description: 'List of users',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      data: { type: 'array', items: { $ref: '#/components/schemas/User' } },
                      meta: { $ref: '#/components/schemas/PaginationMeta' },
                    },
                  },
                },
              },
            },
            401: { description: 'Unauthorized' },
            403: { description: 'Forbidden — admin role required' },
          },
        },
      },

      '/api/users/{id}': {
        get: {
          tags: ['Users'],
          summary: 'Get single user by ID',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'User object', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
            404: { description: 'User not found' },
          },
        },
        delete: {
          tags: ['Users'],
          summary: 'Delete (deactivate) a user',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'User deactivated' },
            404: { description: 'User not found' },
          },
        },
        patch: {
          tags: ['Users'],
          summary: 'Update user role or status',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    name:      { type: 'string',  example: 'Bob Jones' },
                    role:      { type: 'string',  enum: ['admin', 'analyst', 'viewer'] },
                    is_active: { type: 'boolean', example: true },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'User updated', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
            400: { description: 'Validation error' },
            404: { description: 'User not found' },
          },
        },
      },

      // ── TRANSACTIONS (= /api/records in this codebase) ─────────────────────
      '/api/records': {
        post: {
          tags: ['Transactions'],
          summary: 'Create a new transaction',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/RecordBody' } } },
          },
          responses: {
            201: { description: 'Record created', content: { 'application/json': { schema: { $ref: '#/components/schemas/Record' } } } },
            400: { description: 'Validation error' },
            403: { description: 'Forbidden — analyst or admin required' },
          },
        },
        get: {
          tags: ['Transactions'],
          summary: 'Get all transactions with filters and pagination',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'type',  in: 'query', schema: { type: 'string', enum: ['income', 'expense'] }, description: 'Filter by type' },
            { name: 'from',  in: 'query', schema: { type: 'string', format: 'date' }, description: 'Start date (YYYY-MM-DD)' },
            { name: 'to',    in: 'query', schema: { type: 'string', format: 'date' }, description: 'End date (YYYY-MM-DD)' },
            { name: 'page',  in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 20, maximum: 100 } },
          ],
          responses: {
            200: {
              description: 'Paginated records',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      data: { type: 'array', items: { $ref: '#/components/schemas/Record' } },
                      meta: { $ref: '#/components/schemas/PaginationMeta' },
                    },
                  },
                },
              },
            },
          },
        },
      },

      '/api/records/{id}': {
        get: {
          tags: ['Transactions'],
          summary: 'Get a single transaction by ID',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'Record', content: { 'application/json': { schema: { $ref: '#/components/schemas/Record' } } } },
            404: { description: 'Not found' },
          },
        },
        patch: {
          tags: ['Transactions'],
          summary: 'Update a transaction (partial)',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: {
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    amount:   { type: 'number',  example: 2000 },
                    type:     { type: 'string',  enum: ['income', 'expense'] },
                    category: { type: 'string',  example: 'Rent' },
                    date:     { type: 'string',  format: 'date', example: '2025-04-01' },
                    notes:    { type: 'string',  example: 'Updated note' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Updated record', content: { 'application/json': { schema: { $ref: '#/components/schemas/Record' } } } },
            403: { description: 'Forbidden' },
            404: { description: 'Not found' },
          },
        },
        delete: {
          tags: ['Transactions'],
          summary: 'Soft delete a transaction',
          security: [{ bearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'Record soft-deleted' },
            403: { description: 'Forbidden — admin only' },
            404: { description: 'Not found' },
          },
        },
      },

      // ── DASHBOARD ───────────────────────────────────────────────────────────
      '/api/dashboard/summary': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get financial summary',
          description: 'Returns `totalIncome`, `totalExpenses`, `netBalance`, `totalTransactions`.',
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'Summary',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      totalIncome:       { type: 'number', example: 50000 },
                      totalExpenses:     { type: 'number', example: 30000 },
                      netBalance:        { type: 'number', example: 20000 },
                      totalTransactions: { type: 'integer', example: 47 },
                    },
                  },
                },
              },
            },
          },
        },
      },

      '/api/dashboard/by-category': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get per-category totals (category-breakdown)',
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'Array of category totals',
              content: {
                'application/json': {
                  schema: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        category: { type: 'string',  example: 'Salary' },
                        total:    { type: 'number',  example: 35000 },
                        type:     { type: 'string',  example: 'income' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },

      '/api/dashboard/trends': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get monthly income vs expense trends',
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: 'months', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 60, default: 12 }, description: 'How many months back to include' },
          ],
          responses: {
            200: {
              description: 'Monthly trend data',
              content: {
                'application/json': {
                  schema: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        month:    { type: 'string',  example: '2025-03' },
                        income:   { type: 'number',  example: 5000 },
                        expenses: { type: 'number',  example: 3200 },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },

      '/api/dashboard/recent': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get last 10 transactions sorted by date (recent-activity)',
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'Ten most recent records',
              content: {
                'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Record' } } },
              },
            },
          },
        },
      },

      // weekly-summary — not yet in the router but documenting per spec
      '/api/dashboard/weekly-summary': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get income and expense for the last 7 days',
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: 'Weekly totals',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      income:   { type: 'number', example: 1200 },
                      expenses: { type: 'number', example: 800 },
                      period:   { type: 'string', example: '2025-03-25 to 2025-04-01' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    // ── tag ordering / descriptions ────────────────────────────────────────────
    tags: [
      { name: 'Auth',         description: 'Authentication endpoints' },
      { name: 'Users',        description: 'User management (Admin only)' },
      { name: 'Transactions', description: 'Financial transaction operations' },
      { name: 'Dashboard',    description: 'Dashboard analytics and summaries' },
    ],
  },
  apis: [], // all paths are defined inline above — no file scanning needed
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
