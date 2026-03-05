const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

/**
 * PM2 ecosystem config untuk deployment time-flow-fe
 *
 * Usage:
 *   pm2 start ecosystem.config.cjs
 *   pm2 start ecosystem.config.cjs --env production
 *
 * Env diambil dari .env (PORT, NEXT_PUBLIC_API_URL, dll)
 */
module.exports = {
  apps: [
    {
      name: "time-flow-fe",
      script: "node_modules/next/dist/bin/next",
      args: "start",
      cwd: __dirname,
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "production",
        PORT: process.env.PORT || 3004,
        NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000",
      },
      env_production: {
        NODE_ENV: "production",
        PORT: process.env.PORT || 3004,
        NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000",
      },
    },
  ],
};
