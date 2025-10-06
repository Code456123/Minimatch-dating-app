module.exports = {
    jwtSecret: process.env.JWT_SECRET || "fallback_secret",
    jwtExpiration: process.env.JWT_EXPIRATION || "7d",
    bcryptSaltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12,
    mongoUri: process.env.MONGODB_URI || "mongodb://localhost:27017/minimatch",
    port: process.env.PORT || 5000,
    clientUrl: process.env.CLIENT_URL || "http://localhost:3000"
  };