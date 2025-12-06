import { ZodError } from 'zod';

// Generic validation middleware
export const validateRequest = (schema, type = 'body') => {
  return (req, res, next) => {
    try {
      let data;
      // Validate based on schema type
      if (type === 'query') {
        data = req.query;
      } else if (type === 'params') {
        data = req.params;
      } else {
        data = req.body;
      }
      const validatedData = schema.parse(data);
      // Attach validated data to request
      if (type === 'query') {
        Object.assign(req.query, validatedData);
      } else if (type === 'params') {
        req.params = validatedData;
      } else {
        req.body = validatedData;
      }
      next();
    } catch (error) {
      if (error instanceof ZodError && Array.isArray(error.errors)) {
        const errors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }));
        return res.status(400).json({
          error: 'Validation failed',
          details: errors
        });
      }
      // For non-Zod errors, pass to next error handler
      next(error);
    }
  };
};

// Helper function to create validation middleware
export const createValidationMiddleware = (schema, type = 'body') => {
  return validateRequest(schema, type);
}; 