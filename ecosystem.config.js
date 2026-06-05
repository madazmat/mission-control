module.exports = {
  apps: [
    {
      name: "mission-control",
      script: "./node_modules/.bin/next",
      args: "start",
      env: {
        NODE_ENV: "production",
        PORT: 3001,
        HOSTNAME: "0.0.0.0",
      },
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      max_restarts: 5,
      min_uptime: "10s",
      log_file: "/tmp/mission-control-pm2.log",
      error_file: "/tmp/mission-control-err.log",
      out_file: "/tmp/mission-control-out.log",
    },
  ],
};