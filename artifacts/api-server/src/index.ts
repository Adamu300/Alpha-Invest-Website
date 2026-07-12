import cron from "node-cron";
import app from "./app";
import { logger } from "./lib/logger";
import { runDailyAccrual } from "./lib/profitAccrual";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");

  // Catch up any accrual owed since the server was last running, then run
  // once a day. Both the cron tick and the admin's manual trigger call the
  // same idempotent function.
  runDailyAccrual().catch((err) => logger.error({ err }, "Startup accrual run failed"));
  cron.schedule("0 1 * * *", () => {
    runDailyAccrual().catch((err) => logger.error({ err }, "Scheduled accrual run failed"));
  });
});
