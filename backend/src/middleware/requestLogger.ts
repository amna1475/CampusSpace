import { randomUUID } from "node:crypto";
import { pinoHttp } from "pino-http";
import { logger } from "../config/logger";

const HEADER = "x-correlation-id";

/** Logs each request with a correlation ID, reusing the caller's ID when it is well formed. */
export const requestLogger = pinoHttp({
  logger,
  genReqId: (req, res) => {
    const incoming = req.headers[HEADER];
    const id =
      typeof incoming === "string" && /^[\w-]{1,64}$/.test(incoming) ? incoming : randomUUID();
    res.setHeader(HEADER, id);
    return id;
  },
  customAttributeKeys: { reqId: "correlationId" },
  quietReqLogger: true,
  customLogLevel: (_req, res, err) =>
    err || res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info",
  // Headers are left out so tokens never reach the logs.
  serializers: {
    req: (req) => ({ method: req.method, url: req.url }),
    res: (res) => ({ statusCode: res.statusCode }),
  },
});
