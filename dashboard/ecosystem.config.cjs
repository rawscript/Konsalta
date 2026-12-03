module.exports = {
  apps: [
    {
      name: "konsalta",
      cwd: "/var/www/subdomains/konsalta/dashboard",
      script: "./server.js", // Update to "./index.js" or "./app.js" if your entry file differs
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "development",
        PORT: 44025
      },
      env_production: {
        NODE_ENV: "production",
        PORT: 44025
      }
    }
  ]
};