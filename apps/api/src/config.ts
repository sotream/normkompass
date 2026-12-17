import type { NestExpressApplication } from '@nestjs/platform-express';

/** What the page may load: its own origin only. */
export const CONTENT_SECURITY_POLICY = "default-src 'self'; frame-ancestors 'none'";

/** Largest request body; a question is at most 1000 characters. */
export const BODY_LIMIT = '16kb';

/** Body size limit and content security policy, for every response. Needs `bodyParser: false` at creation. */
export function protect(app: NestExpressApplication): void {
  app.useBodyParser('json', { limit: BODY_LIMIT });
  app.use(
    (_req: unknown, res: { setHeader(name: string, value: string): void }, next: () => void) => {
      res.setHeader('Content-Security-Policy', CONTENT_SECURITY_POLICY);
      next();
    },
  );
}

/** The API listens on the loopback address unless HOST says otherwise: the page is meant for local use. */
export const listenHost = (env: NodeJS.ProcessEnv): string =>
  env.HOST?.trim() ? env.HOST.trim() : '127.0.0.1';
