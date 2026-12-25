import type { Server } from "node:http";
import { WebSocket, WebSocketServer } from "ws";
import { sarvamConfig } from "@koavo/sarvam";
import { spendTicket } from "../services/tickets.js";

/**
 * The live listening socket.
 *
 * Saaras wants the key in a header, which a browser cannot set on a WebSocket,
 * so the browser talks to us and we talk to Sarvam. The key never leaves here.
 *
 * Saaras closes after 60 seconds of silence, so we ping while a session is
 * open and the learner is thinking.
 */
const pingEveryMs = 20_000;

export interface VoiceOptions {
  /** auto lets a learner mix Hindi and English in one sentence. */
  readonly defaultLanguage?: string;
}

export function attachVoiceSocket(server: Server, options: VoiceOptions = {}): WebSocketServer {
  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (request, socket, head) => {
    const url = new URL(request.url ?? "/", "http://localhost");
    if (url.pathname !== "/voice") return;

    const ticket = url.searchParams.get("ticket") ?? "";
    const checked = spendTicket(ticket);
    if (!checked.ok) {
      socket.write(`HTTP/1.1 401 Unauthorized\r\n\r\n${checked.reason}`);
      socket.destroy();
      return;
    }

    wss.handleUpgrade(request, socket, head, (client) => {
      wss.emit("connection", client, request, checked.sessionId);
    });
  });

  wss.on("connection", (client: WebSocket, request) => {
    const config = sarvamConfig();
    const url = new URL(request.url ?? "/", "http://localhost");
    const language = url.searchParams.get("language") ?? options.defaultLanguage ?? "auto";
    // Words the learner is likely to say, so names and commands come through.
    const terms = (url.searchParams.get("terms") ?? "").slice(0, 500);

    if (config.mode !== "live") {
      client.send(
        JSON.stringify({
          event: "koavo.unavailable",
          reason: "Live listening needs live mode. Use the buttons instead.",
        }),
      );
      client.close();
      return;
    }

    const upstreamUrl = new URL("wss://api.sarvam.ai/speech-to-text-realtime/ws");
    upstreamUrl.searchParams.set("model", "saaras:v4");
    upstreamUrl.searchParams.set("language_code", language);
    upstreamUrl.searchParams.set("sample_rate", "16000");
    if (terms !== "") upstreamUrl.searchParams.set("vocabulary", terms);

    const upstream = new WebSocket(upstreamUrl, {
      headers: { "api-subscription-key": config.apiKey },
    });

    let ping: NodeJS.Timeout | undefined;

    const shutDown = (): void => {
      if (ping) clearInterval(ping);
      ping = undefined;
      if (upstream.readyState === WebSocket.OPEN) upstream.close();
      if (client.readyState === WebSocket.OPEN) client.close();
    };

    upstream.on("open", () => {
      client.send(JSON.stringify({ event: "koavo.ready" }));
      // Saaras hangs up after 60 seconds with no audio. A learner reading an
      // error message is silent for far longer than that.
      ping = setInterval(() => {
        if (upstream.readyState === WebSocket.OPEN) upstream.send(JSON.stringify({ event: "ping" }));
      }, pingEveryMs);
    });

    upstream.on("message", (data) => {
      if (client.readyState === WebSocket.OPEN) client.send(data.toString());
    });

    upstream.on("error", () => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({ event: "koavo.unavailable", reason: "I cannot hear you just now." }));
      }
      shutDown();
    });

    upstream.on("close", shutDown);

    client.on("message", (data, isBinary) => {
      if (upstream.readyState !== WebSocket.OPEN) return;
      // Audio goes straight through: 16 kHz mono, frames of half a second or less.
      upstream.send(data, { binary: isBinary });
    });

    client.on("close", shutDown);
    client.on("error", shutDown);
  });

  return wss;
}
