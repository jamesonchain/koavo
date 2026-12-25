import { createApp } from "./app.js";
import { loadApiConfig } from "./config.js";

const config = loadApiConfig();
const app = createApp(config);

app.listen(config.port, () => {
  console.log(`Koavo API listening on ${config.port} (${config.nodeEnv})`);
});
