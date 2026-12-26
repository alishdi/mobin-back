import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().default(3000),
  MONGO_URI: Joi.string().required(),
  POSTGRES_ENABLED: Joi.alternatives().try(Joi.boolean(), Joi.string()).default(false),
  POSTGRES_HOST: Joi.string().optional().allow(''),
  POSTGRES_PORT: Joi.number().default(5432),
  POSTGRES_USER: Joi.string().optional().allow(''),
  POSTGRES_PASSWORD: Joi.string().optional().allow(''),
  POSTGRES_DB: Joi.string().optional().allow(''),
  DRAGONFLY_HOST: Joi.string().default('localhost'),
  DRAGONFLY_PORT: Joi.number().default(6379),
  DRAGONFLY_PASSWORD: Joi.string().allow('').optional(),
  JWT_SECRET: Joi.string().min(8).required(),
  JWT_EXPIRES_IN: Joi.string().default('1d'),
  COOKIE_NAME: Joi.string().default('mk_access_token'),
  SUPER_ADMIN_PHONE: Joi.string().required(),
  SUPER_ADMIN_PASSWORD: Joi.string().min(6).required(),
  SUPER_ADMIN_NAME: Joi.string().default('سوپر ادمین'),
  EXTERNAL_CLIENT_API_KEY: Joi.string().min(8).required(),
  CORS_ORIGINS: Joi.string().allow('').default(''),
});
