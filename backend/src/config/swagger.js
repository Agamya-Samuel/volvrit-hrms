const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'HRMS API Documentation',
      version: '1.0.0',
      description: 'Human Resource Management System API with authentication, employee management, and attendance tracking.',
    },
    servers: [
      {
        url: process.env.API_URL || 'http://localhost:5000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'User ID' },
            name: { type: 'string', description: 'Full name' },
            email: { type: 'string', format: 'email', description: 'Email address' },
            role: { type: 'string', enum: ['hr', 'employee'], description: 'User role' },
            department: { type: 'string', description: 'Department name' },
            isActive: { type: 'boolean', description: 'Account active status' },
            createdAt: { type: 'string', format: 'date-time', description: 'Account creation date' },
          },
        },
        Attendance: {
          type: 'object',
          properties: {
            _id: { type: 'string', description: 'Attendance record ID' },
            userId: { type: 'string', description: 'User ID' },
            date: { type: 'string', format: 'date', description: 'Attendance date' },
            checkInTime: { type: 'string', format: 'date-time', description: 'Check-in timestamp' },
            checkOutTime: { type: 'string', format: 'date-time', description: 'Check-out timestamp' },
            status: { type: 'string', enum: ['present', 'absent', 'half-day'], description: 'Attendance status' },
            notes: { type: 'string', description: 'Optional notes' },
            duration: { type: 'number', description: 'Duration in minutes' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            message: { type: 'string', description: 'Error message' },
            errors: { type: 'array', items: { type: 'string' }, description: 'Validation errors' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/controllers/*.js'],
};

module.exports = swaggerJsdoc(options);
