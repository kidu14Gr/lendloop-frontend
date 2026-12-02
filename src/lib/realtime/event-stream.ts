/**
 * Minimal Server-Sent Events client over fetch, so we can send the access
 * token in the Authorization header (the browser's EventSource can't).
 * Reconnects with backoff and a fresh token whenever the stream drops.
 */
export interface StreamEvent {
  type: string;
  data: unknown;
}

export function openEventStream(options: {
  url: string;
  getToken: () => Promise<string | null>;
  onEvent: (event: StreamEvent) => void;
}): () => void {
  const controller = new AbortController();
  let attempt = 0;

  const run = async () => {
    while (!controller.signal.aborted) {
      try {
        const token = await options.getToken();
        if (!token) throw new Error('signed out');
        const response = await fetch(options.url, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'text/event-stream',
          },
          signal: controller.signal,
          cache: 'no-store',
        });
        if (!response.ok || !response.body)
          throw new Error(`HTTP ${response.status}`);
        attempt = 0;

        const reader = response.body
          .pipeThrough(new TextDecoderStream())
          .getReader();
        let buffer = '';
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += value;
          let boundary;
          while ((boundary = buffer.indexOf('\n\n')) !== -1) {
            const chunk = buffer.slice(0, boundary);
            buffer = buffer.slice(boundary + 2);
            let type = 'message';
            const data: string[] = [];
            for (const line of chunk.split('\n')) {
              if (line.startsWith('event:')) type = line.slice(6).trim();
              else if (line.startsWith('data:'))
                data.push(line.slice(5).trimStart());
            }
            if (!data.length) continue;
            try {
              options.onEvent({ type, data: JSON.parse(data.join('\n')) });
            } catch {
              // ignore malformed events
            }
          }
        }
      } catch {
        if (controller.signal.aborted) return;
      }
      // Backoff: 1s, 2s, 4s … up to 30s.
      const delay = Math.min(30_000, 1000 * 2 ** attempt++);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  };

  void run();
  return () => controller.abort();
}
