import { createApp } from "./app.js";
import { loadApiConfig } from "./config.js";
import { attachVoiceSocket } from "./routes/voice.js";

const config = loadApiConfig();
const app = createApp(config);

const server = app.listen(config.port, () => {
  console.log(`Koavo API listening on ${config.port} (${config.nodeEnv})`);
});

// The voice socket lives on the same server, because Railway gives us one port.
attachVoiceSocket(server);
