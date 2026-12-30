// app/test/health.test.js
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
 
const url = "http://localhost:3000";
let server;
 
before(async () => {
  // start the app, no database
  server = spawn("node", ["server.js"], {
    env: { ...process.env, DB_HOST: "nowhere" }
  });
 
  for (let i = 0; i < 50; i++) {
    try {
      await fetch(url + "/health");
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 100));
    }
  }
 
  throw new Error("the app did not start");
});
 
after(() => server.kill());
 
test("GET /health answers 200 ok", async () => {
  const res = await fetch(url + "/health");
 
  assert.strictEqual(res.status, 200);
  assert.strictEqual(await res.text(), "ok");
});
 
test("GET /ready answers 503 when there is no database", async () => {
  assert.strictEqual((await fetch(url + "/ready")).status, 503);
});
 