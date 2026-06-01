const http = require("node:http");
const { startServer } = require("./server");

const startupTimeoutMs = 8000;

if (!process.env.APP_RUNTIME_SECRET) {
  console.error(
    "verify:runtime requires APP_RUNTIME_SECRET so the startup check matches production expectations."
  );
  process.exit(1);
}

async function probeHealth() {
  let runtime;

  try {
    runtime = await Promise.race([
      startServer(),
      new Promise((_, reject) => {
        setTimeout(() => reject(new Error("verify:runtime timed out during startup.")), startupTimeoutMs);
      }),
    ]);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }

  const request = http.get(`http://127.0.0.1:${runtime.port}/health`, (response) => {
    let body = "";

    response.on("data", (chunk) => {
      body += chunk;
    });

    response.on("end", async () => {
      if (response.statusCode === 200) {
        console.log(`verify:runtime ok: ${body}`);
        await new Promise((resolve, reject) => {
          runtime.server.close((error) => {
            if (error) {
              reject(error);
              return;
            }

            resolve();
          });
        });
        process.exit(0);
        return;
      }

      console.error(`verify:runtime received status ${response.statusCode}.`);
      runtime.server.close(() => {
        process.exit(1);
      });
    });
  });

  request.on("error", () => {
    runtime.server.close(() => {
      console.error("verify:runtime failed while probing /health.");
      process.exit(1);
    });
  });
}

probeHealth();
