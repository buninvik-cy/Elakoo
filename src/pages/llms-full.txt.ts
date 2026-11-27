import { llmsFullTxt, textResponse } from '../lib/llms.mjs';
export const GET = () => textResponse(llmsFullTxt());
