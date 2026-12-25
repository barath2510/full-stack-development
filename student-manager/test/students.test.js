import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { app, init, db } from "../server/app.js";
test.after(() => db.end());

test("MySQL student lifecycle and validation", async (t) => {
  await init();
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const base = "http://127.0.0.1:" + server.address().port + "/api/students";
  async function call(method, path, body, status) {
    const res = await fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    assert.equal(res.status, status);
    if (status !== 204) return res.json();
  }
  const roll = randomUUID().slice(0, 16).toUpperCase();
  const data = {
    roll,
    name: "Maya O'Neil",
    email: roll.toLowerCase() + "@example.org",
    course: "Physics",
    year: 2,
  };
  await call("POST", "", { ...data, year: 9 }, 400);
  await call("POST", "", { ...data, email: "bad" }, 400);
  const { id } = await call("POST", "", data, 201);
  t.after(() =>
    db.execute("DELETE FROM students WHERE id=? AND roll=?", [id, roll]),
  );
  await call("POST", "", { ...data, email: "b" + data.email }, 409);
  await call("POST", "", { ...data, roll: roll + "X" }, 409);
  const path = "/" + id;
  assert.deepEqual(await call("GET", path, undefined, 200), { ...data, id });
  const found = await call("GET", "?q=" + roll.toLowerCase(), undefined, 200);
  assert.ok(found.some((row) => row.id === id));
  await call("PUT", path, { ...data, year: 3 }, 204);
  assert.equal((await call("GET", path, undefined, 200)).year, 3);
  await call("DELETE", path, undefined, 204);
  await call("GET", path, undefined, 404);
  await call("DELETE", path, undefined, 404);
});
