/**
 * One conversation with a worker that runs the learner's code, with a time
 * limit that is enforced by throwing the worker away.
 *
 * A time limit that only stops listening is not a limit: the code keeps
 * running, and a loop with no end eats the device. Terminating the worker is
 * the only thing that really stops it, so that is what happens, and the next
 * run gets a new one.
 */
export class Sandbox {
  private worker: Worker | undefined;
  private next = 0;

  constructor(
    private readonly url: string,
    private readonly options: WorkerOptions | undefined,
    /** How long any one run may take before the worker is destroyed. */
    private readonly limitMs = 5_000,
  ) {}

  private get(): Worker {
    if (this.worker === undefined) {
      this.worker = this.options === undefined ? new Worker(this.url) : new Worker(this.url, this.options);
    }
    return this.worker;
  }

  /** Throws the worker away, stopping whatever it is doing. */
  stop(): void {
    this.worker?.terminate();
    this.worker = undefined;
  }

  async run<T>(message: Record<string, unknown>): Promise<T | { readonly timedOut: true }> {
    const worker = this.get();
    const id = `${(this.next += 1)}`;

    return new Promise<T | { readonly timedOut: true }>((resolve) => {
      const timer = setTimeout(() => {
        cleanUp();
        // Gone, not merely ignored. A runaway loop stops here.
        this.stop();
        resolve({ timedOut: true });
      }, this.limitMs);

      const onMessage = (event: MessageEvent) => {
        const data = event.data as { id?: string };
        // The worker says hello while it loads; that is not our answer.
        if (data.id !== id) return;
        cleanUp();
        resolve(event.data as T);
      };

      const onError = () => {
        cleanUp();
        this.stop();
        resolve({ timedOut: true });
      };

      function cleanUp(): void {
        clearTimeout(timer);
        worker.removeEventListener("message", onMessage);
        worker.removeEventListener("error", onError);
      }

      worker.addEventListener("message", onMessage);
      worker.addEventListener("error", onError);
      worker.postMessage({ ...message, id });
    });
  }
}
