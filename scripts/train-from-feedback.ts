import { TrainingScheduler } from "../src/feedback-handler.js";

// Developed by Aodhan Ferry.
async function main() {
  const scheduler = new TrainingScheduler("./data");
  scheduler.initialize();
  const result = await scheduler.trainModel();
  console.log(result);
}

main().catch((err) => {
  console.error("Training failed:", err);
  process.exitCode = 1;
});
