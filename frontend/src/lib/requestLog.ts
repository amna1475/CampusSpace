import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import { correlationIdFrom } from "./correlationId";
import { logger } from "./logger";

const requests = new AsyncLocalStorage<{ correlationId: string }>();

/** The ID of the request being handled, or undefined outside withRequestLog. */
export const currentCorrelationId = () => requests.getStore()?.correlationId;

/** The logger for the request being handled: every line carries its correlation ID. */
export const requestLogger = () => logger.child({ ...requests.getStore() });

/** Wraps a Route Handler: logs when a request arrives, and its status and duration when it ends. */
export function withRequestLog<R extends Request, C>(
  handler: (request: R, context: C) => Response | Promise<Response>,
) {
  return (request: R, context: C): Promise<Response> =>
    requests.run({ correlationId: correlationIdFrom(request.headers) }, async () => {
      const log = requestLogger();
      const start = performance.now();
      const durationMs = () => Math.round(performance.now() - start);
      // Path only: query strings can hold private values
      const details = { method: request.method, path: new URL(request.url).pathname };

      log.info(details, "Request received");
      try {
        const response = await handler(request, context);
        const level = response.status >= 500 ? "error" : response.status >= 400 ? "warn" : "info";
        log[level](
          { ...details, statusCode: response.status, durationMs: durationMs() },
          "Request completed",
        );
        return response;
      } catch (err) {
        log.error({ ...details, statusCode: 500, durationMs: durationMs(), err }, "Request completed");
        throw err;
      }
    });
}
