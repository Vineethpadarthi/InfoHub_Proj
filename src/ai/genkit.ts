// Safe Genkit wrapper: use real Genkit when API key is present, otherwise export a minimal mock
// This prevents the dev server from crashing when the GOOGLE_API_KEY / GEMINI_API_KEY is not set.

import type {ZodSchema, ZodTypeAny} from 'zod';

let ai: any;

const hasKey = Boolean(process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY);

if (hasKey) {
  // Use the real genkit package when an API key is provided.
  // Keep import dynamic to avoid evaluation-time throws when the package checks for env vars.
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { genkit } = require('genkit');
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { googleAI } = require('@genkit-ai/google-genai');

  ai = genkit({
    plugins: [googleAI()],
    model: 'googleai/gemini-2.5-flash',
  });
} else {
  // Minimal mocked ai surface for development. It implements definePrompt and defineFlow
  // with predictable behavior so flows using ai don't throw on import.
  ai = {
    definePrompt: (opts: any) => {
      // Return an async function that returns a mocked output based on input
      return async (input: any) => {
        // If historicalRates present, make a simple average suggestion
        let suggestedRate = 1;
        try {
          const rates = input?.historicalRates;
          if (Array.isArray(rates) && rates.length) {
            suggestedRate = rates.reduce((a: number, b: number) => a + b, 0) / rates.length;
          }
        } catch (_) {
          suggestedRate = 1;
        }
        return {
          output: {
            suggestedRate,
            reasoning: 'Mocked suggestion: average of provided historical rates (no AI key configured).',
          },
        };
      };
    },
    defineFlow: (_opts: any, handler: any) => {
      // Return an async function that runs the provided handler. If the handler attempts to
      // call prompt (which is also mocked), it will run correctly.
      return async (input: any) => {
        return handler(input);
      };
    },
  };
  // Keep type as any to avoid needing genkit types here.
}

export { ai };
