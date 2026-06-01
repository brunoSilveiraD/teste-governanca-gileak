const http = require("node:http");

function readRuntimeConfig() {
  const requiredRuntimeSecret = process.env.APP_RUNTIME_SECRET;

  if (!requiredRuntimeSecret) {
    throw new Error(
      "Runtime configuration error: APP_RUNTIME_SECRET is required for npm start."
    );
  }

  const port = Number.parseInt(process.env.APP_PORT || "3210", 10);

  if (Number.isNaN(port) || port <= 0) {
    throw new Error(
      "Runtime configuration error: APP_PORT must be a positive integer."
    );
  }

  return {
    port,
    requiredRuntimeSecret,
  };
}

function createServer() {
  return http.createServer((request, response) => {
    if (request.url === "/health") {
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(
        JSON.stringify({
          status: "ok",
          mode: "runtime-lab",
          requiredConfigLoaded: true,
        })
      );
      return;
    }

    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(
      JSON.stringify({
        message: "Runtime lab app is running.",
        health: "/health",
      })
    );
  });
}

function startServer() {
  return new Promise((resolve, reject) => {
    let config;

    try {
      config = readRuntimeConfig();
    } catch (error) {
      reject(error);
      return;
    }

    const server = createServer();

    server.once("error", reject);
    server.listen(config.port, () => {
      console.log(`Runtime lab app listening on port ${config.port}`);
      resolve({
        port: config.port,
        server,
      });
    });
  });
}

module.exports = {
  startServer,
};

if (require.main === module) {
  startServer().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
