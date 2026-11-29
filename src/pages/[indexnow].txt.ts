// IndexNow key file (https://www.indexnow.org): /<key>.txt must contain the key.
import { config } from '../lib/sections.mjs';
export function getStaticPaths() {
  return config.indexNowKey ? [{ params: { indexnow: config.indexNowKey } }] : [];
}
export const GET = () => new Response(config.indexNowKey, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
