import { app, db, init } from "./app.js";

try {
  await init();
  const port = Number(process.env.PORT || 3000);
  const server = app.listen(port, process.env.HOST || "127.0.0.1", (err) => {
    if (err) {
      console.error("Cannot listen on port", port, err.code);
      db.end();
    } else console.log("Student Manager running on port", port);
  });
  for (const signal of ["SIGTERM", "SIGINT"])
    process.once(signal, () => server.close(() => db.end()));
} catch (err) {
  console.error(
    "MySQL startup failed. Check .env, database and permissions.",
    err.code,
    err.message,
  );
  await db.end();
  process.exitCode = 1;
}
