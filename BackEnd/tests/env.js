// Runs before any test file imports the app, so config that is read at import
// time (JWT secrets in Auth/tokens.js) sees these values.
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_access_secret_at_least_32_characters_long";
process.env.JWT_REFRESH_SECRET = "test_refresh_secret_at_least_32_characters_long";
process.env.JWT_EXPIRE = "15m";
process.env.JWT_REFRESH_EXPIRE = "7d";
process.env.EMAIL_PROVIDER = "console";
process.env.CORS_ORIGIN = "http://localhost:3000";
process.env.AUTH_RATE_LIMIT_MAX = "1000";
process.env.RATE_LIMIT_MAX = "1000";
