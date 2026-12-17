/** The API listens on the loopback address unless HOST says otherwise: the page is meant for local use. */
export const listenHost = (env: NodeJS.ProcessEnv): string =>
  env.HOST?.trim() ? env.HOST.trim() : '127.0.0.1';
