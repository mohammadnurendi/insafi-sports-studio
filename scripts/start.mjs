// Starts the built website (.output, from `npm run build`). Listens on 127.0.0.1 by default: nginx sits in front.
// Env: HOST (default 127.0.0.1), PORT (default 3000), API_ORIGIN (default http://127.0.0.1:3200).
process.env.HOST ||= "127.0.0.1";
process.env.PORT ||= "3000";
await import("../.output/server/index.mjs");
