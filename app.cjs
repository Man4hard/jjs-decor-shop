// Startup file for cPanel "Setup Node.js App" (Passenger). Run `bun run build:node` first.
import("./.output/server/index.mjs").catch((err) => {
  console.error(err);
  process.exit(1);
});
