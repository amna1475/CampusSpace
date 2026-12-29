// Set before the app loads, so a developer's .env is never used by tests.
process.env.NODE_ENV = "test";
process.env.LOG_LEVEL = "silent";
process.env.MONGODB_URI = process.env.TEST_MONGODB_URI;
process.env.JWT_SECRET = "test-only-secret-that-is-long-enough";
process.env.JWT_EXPIRES_IN = "1h";
process.env.CORS_ORIGIN = "http://localhost:3000";
