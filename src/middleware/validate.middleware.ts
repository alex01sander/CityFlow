import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

export type ValidationSource = 'body' | 'params' | 'query';

/**
 * Middleware factory para validação com Zod
 * Uso: validate(MySchema, 'body')
 */
export const validate = (schema: ZodSchema, source: ValidationSource = 'body') => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dataToValidate =
        source === 'body' ? req.body : source === 'params' ? req.params : req.query;

      const validated = await schema.parseAsync(dataToValidate);

      // Substituir dados validados e sanitizados
      if (source === 'body') {
        req.body = validated;
      } else if (source === 'params') {
        req.params = validated as any;
      } else {
        req.query = validated as any;
      }

      next();
    } catch (error: any) {
      // Zod error
      if (error.errors) {
        const messages = error.errors
          .map((e: any) => `${e.path.join('.')}: ${e.message}`)
          .join('; ');
        return res.status(400).json({
          success: false,
          error: { message: `Validation failed: ${messages}`, code: 'VALIDATION_ERROR' },
        });
      }

      // Generic error
      return res.status(500).json({
        success: false,
        error: { message: 'Error validating data', code: 'VALIDATION_ERROR' },
      });
    }
  };
};

export default validate;
