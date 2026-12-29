function required(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Missing environment variable: ${name}`)
  return value
}

// Anything but true or false stops the start: a typo must not silently pick a side.
function booleanOrDefault(name: string, defaultValue: boolean): boolean {
  const value = process.env[name]
  if (!value) return defaultValue
  if (value === 'true') return true
  if (value === 'false') return false
  throw new Error(`Invalid environment variable: ${name} must be true or false`)
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5180',
  // On by default: forgetting the variable must not weaken a deployment.
  isCookieSecure: booleanOrDefault('COOKIE_SECURE', true),
  databaseUrl: required('DATABASE_URL'),
  cloudinary: {
    cloudName: required('CLOUDINARY_CLOUD_NAME'),
    apiKey: required('CLOUDINARY_API_KEY'),
    apiSecret: required('CLOUDINARY_API_SECRET'),
  },
}
