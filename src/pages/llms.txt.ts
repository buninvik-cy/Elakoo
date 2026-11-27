import { llmsTxt, textResponse } from '../lib/llms.mjs';
export const GET = () => textResponse(llmsTxt());
