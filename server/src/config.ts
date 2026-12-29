import { z } from 'zod'

const DEFAULT_PORT = 3000

// The secrets are only checked for presence: the error message never repeats a value.
const requiredText = z.string().min(1)

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(DEFAULT_PORT),
  CLIENT_ORIGIN: z.url().default('http://localhost:5180'),
  // Only true or false, on by default: a typo or a forgotten variable must not weaken a deployment.
  COOKIE_SECURE: z.stringbool({ truthy: ['true'], falsy: ['false'] }).default(true),
  DATABASE_URL: requiredText,
  CLOUDINARY_CLOUD_NAME: requiredText,
  CLOUDINARY_API_KEY: requiredText,
  CLOUDINARY_API_SECRET: requiredText,
})

const parsed = envSchema.safeParse(process.env)
if (!parsed.success) {
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`)
}
const env = parsed.data

export const config = {
  port: env.PORT,
  clientOrigin: env.CLIENT_ORIGIN,
  isCookieSecure: env.COOKIE_SECURE,
  databaseUrl: env.DATABASE_URL,
  cloudinary: {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    apiSecret: env.CLOUDINARY_API_SECRET,
  },
}
