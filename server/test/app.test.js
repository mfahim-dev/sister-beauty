const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const app = require("../src/app");

async function withServer(run) {
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  try {
    const { port } = server.address();
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

function request(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (response) => {
      let body = "";
      response.setEncoding("utf8");
      response.on("data", (chunk) => { body += chunk; });
      response.on("end", () => resolve({
        status: response.statusCode,
        headers: response.headers,
        body: JSON.parse(body),
      }));
    }).on("error", reject);
  });
}

test("liveness endpoint reports the API process and security headers", async () => {
  await withServer(async (baseUrl) => {
    const response = await request(`${baseUrl}/health/live`);
    assert.equal(response.status, 200);
    assert.equal(response.body.status, "ok");
    assert.equal(response.body.service, "sister-beauty-api");
    assert.equal(response.headers["x-content-type-options"], "nosniff");
    assert.equal(response.headers["x-frame-options"], "DENY");
    assert.match(response.headers["x-request-id"], /^[0-9a-f-]{36}$/i);
  });
});

test("readiness endpoint reports an unavailable database before bootstrap", async () => {
  await withServer(async (baseUrl) => {
    const response = await request(`${baseUrl}/health/ready`);
    assert.equal(response.status, 503);
    assert.equal(response.body.status, "degraded");
    assert.equal(response.body.checks.database, "unavailable");
  });
});

test("unknown API routes return a stable JSON error with a request id", async () => {
  await withServer(async (baseUrl) => {
    const response = await request(`${baseUrl}/api/not-a-real-route`);
    assert.equal(response.status, 404);
    assert.equal(response.body.message, "API endpoint not found.");
    assert.equal(response.body.requestId, response.headers["x-request-id"]);
  });
});
