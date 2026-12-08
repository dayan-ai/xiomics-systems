// Cloudflare Pages Function for /api/lead (same origin as the site). All logic lives in relay/lead-relay.mjs,
// which is unit-tested with mocked services (npm run test:relay). Configuration comes from Pages environment
// variables and encrypted secrets only; the names are in README.md.
import { handleLeadConfig, handleLeadPost, methodNotAllowed } from "../../relay/lead-relay.mjs";

export const onRequestPost = ({ request, env }) => handleLeadPost(request, env);
export const onRequestGet = ({ env }) => handleLeadConfig(env);
export const onRequest = () => methodNotAllowed();
