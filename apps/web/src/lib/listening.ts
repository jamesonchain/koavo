/**
 * Listening to the learner while they work.
 *
 * Audio runs in an AudioWorklet, because the Koavo tab is usually hidden
 * behind their editor and a hidden tab's timers are slowed right down. A
 * worklet runs on the audio thread, which is not throttled.
 */
export interface ListenerOptions {
  /** A finished sentence. */
  readonly onFinal: (text: string) => void;
  /** Words as they arrive, for the live caption. */
  readonly onPartial: (text: string) => void;
  /** The learner has started talking, so the coach should stop. */
  readonly onSpeechStart: () => void;
  readonly onTrouble: (message: string) => void;
  readonly language: string;
  /** Names and commands likely to be said, so they come through correctly. */
  readonly terms?: readonly string[];
}

const workletSource = `
class KoavoCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buffer = [];
    // Saaras wants frames of half a second or less at 16 kHz.
    this.target = 8000;
  }
  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;
    const channel = input[0];
    for (let i = 0; i < channel.length; i += 1) this.buffer.push(channel[i]);
    while (this.buffer.length >= this.target) {
      const chunk = this.buffer.slice(0, this.target);
      this.buffer = this.buffer.slice(this.target);
      const pcm = new Int16Array(chunk.length);
      let peak = 0;
      for (let i = 0; i < chunk.length; i += 1) {
        const s = Math.max(-1, Math.min(1, chunk[i]));
        pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        if (Math.abs(s) > peak) peak = Math.abs(s);
      }
      this.port.postMessage({ pcm: pcm.buffer, peak }, [pcm.buffer]);
    }
    return true;
  }
}
registerProcessor('koavo-capture', KoavoCapture);
`;

export class Listener {
  private socket: WebSocket | undefined;
  private context: AudioContext | undefined;
  private node: AudioWorkletNode | undefined;
  private stream: MediaStream | undefined;
  private speaking = false;
  private stopped = false;

  constructor(private readonly options: ListenerOptions) {}

  /** True once the socket is open and audio is flowing. */
  isOpen(): boolean {
    return this.socket?.readyState === WebSocket.OPEN;
  }

  async start(sessionId: string): Promise<boolean> {
    this.stopped = false;
    let ticket: string;
    try {
      const response = await fetch("/api/work/ticket", {
        method: "POST",
        headers: { "x-koavo-session": sessionId },
      });
      if (!response.ok) {
        this.options.onTrouble("Live listening is not available. Use the buttons, or type your question.");
        return false;
      }
      ticket = ((await response.json()) as { value: string }).value;
    } catch {
      this.options.onTrouble("I cannot reach the server to start listening. You can still type.");
      return false;
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          // The coach speaks out loud, so its own voice must not come back in.
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    } catch {
      this.options.onTrouble("I cannot hear you. Press and hold to talk, or type your question.");
      return false;
    }

    const base = process.env["NEXT_PUBLIC_API_WS"] ?? "";
    const origin = base !== "" ? base : `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}`;
    const url = new URL(`${origin}/voice`);
    url.searchParams.set("ticket", ticket);
    url.searchParams.set("language", this.options.language);
    if (this.options.terms && this.options.terms.length > 0) {
      url.searchParams.set("terms", this.options.terms.slice(0, 40).join(","));
    }

    const socket = new WebSocket(url);
    socket.binaryType = "arraybuffer";
    this.socket = socket;

    socket.addEventListener("message", (event) => {
      try {
        const data = JSON.parse(String(event.data)) as {
          event?: string;
          transcript?: string;
          text?: string;
          reason?: string;
        };
        if (data.event === "koavo.unavailable") {
          this.options.onTrouble(data.reason ?? "I cannot hear you just now.");
          return;
        }
        if (data.event === "vad.speech_start") {
          this.speaking = true;
          // The learner is talking, so the coach stops talking at once.
          this.options.onSpeechStart();
          return;
        }
        if (data.event === "vad.speech_end") {
          this.speaking = false;
          return;
        }
        const text = data.transcript ?? data.text ?? "";
        if (text.trim() === "") return;
        if (data.event === "transcript.partial" || data.event === "data.partial") {
          this.options.onPartial(text);
        } else {
          this.options.onFinal(text);
        }
      } catch {
        // A frame we cannot read is not worth telling the learner about.
      }
    });

    socket.addEventListener("error", () => {
      if (!this.stopped) this.options.onTrouble("I lost the connection. Press and hold to talk instead.");
    });

    await this.startAudio(socket);
    return true;
  }

  private async startAudio(socket: WebSocket): Promise<void> {
    const stream = this.stream;
    if (!stream) return;
    // Saaras wants 16 kHz, so ask the browser for it rather than resampling.
    const context = new AudioContext({ sampleRate: 16_000 });
    this.context = context;
    const blob = new Blob([workletSource], { type: "application/javascript" });
    const moduleUrl = URL.createObjectURL(blob);
    await context.audioWorklet.addModule(moduleUrl);
    URL.revokeObjectURL(moduleUrl);

    const source = context.createMediaStreamSource(stream);
    const node = new AudioWorkletNode(context, "koavo-capture");
    this.node = node;
    node.port.onmessage = (event: MessageEvent<{ pcm: ArrayBuffer }>) => {
      if (socket.readyState === WebSocket.OPEN) socket.send(event.data.pcm);
    };
    source.connect(node);
    // Connect to the destination with no gain, so the graph runs without
    // the learner hearing themselves.
    const silent = context.createGain();
    silent.gain.value = 0;
    node.connect(silent).connect(context.destination);
  }

  isLearnerSpeaking(): boolean {
    return this.speaking;
  }

  stop(): void {
    this.stopped = true;
    this.node?.port.close();
    this.node?.disconnect();
    void this.context?.close();
    this.stream?.getTracks().forEach((track) => track.stop());
    if (this.socket?.readyState === WebSocket.OPEN) this.socket.close();
    this.socket = undefined;
    this.context = undefined;
    this.node = undefined;
    this.stream = undefined;
  }
}
