'use server';

/**
 * @fileOverview Suggests a relevant currency conversion rate using a Genkit flow.
 *
 * - suggestConversionRate - A function that suggests a conversion rate.
 * - SuggestConversionRateInput - The input type for the suggestConversionRate function.
 * - SuggestConversionRateOutput - The return type for the suggestConversionRate function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestConversionRateInputSchema = z.object({
  baseCurrency: z.string().describe('The base currency (e.g., INR).'),
  targetCurrency: z.string().describe('The target currency (e.g., USD, EUR).'),
  historicalRates: z.array(z.number()).describe('An array of historical conversion rates for the day.'),
});
export type SuggestConversionRateInput = z.infer<typeof SuggestConversionRateInputSchema>;

const SuggestConversionRateOutputSchema = z.object({
  suggestedRate: z.number().describe('The suggested conversion rate based on historical data.'),
  reasoning: z.string().describe('The reasoning behind the suggested rate.'),
});
export type SuggestConversionRateOutput = z.infer<typeof SuggestConversionRateOutputSchema>;

export async function suggestConversionRate(input: SuggestConversionRateInput): Promise<SuggestConversionRateOutput> {
  return suggestConversionRateFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestConversionRatePrompt',
  input: {schema: SuggestConversionRateInputSchema},
  output: {schema: SuggestConversionRateOutputSchema},
  prompt: `You are an expert financial analyst. Given the base currency {{{baseCurrency}}}, the target currency {{{targetCurrency}}}, and a list of historical conversion rates for the day: {{{historicalRates}}}, suggest a relevant conversion rate. Explain your reasoning for choosing this rate.

Ensure the suggestedRate is a number and the reasoning is clear and concise.

Output in JSON format:
{
  "suggestedRate": <suggested rate>,
  "reasoning": "<reasoning for the suggested rate>"
}`,
});

const suggestConversionRateFlow = ai.defineFlow(
  {
    name: 'suggestConversionRateFlow',
    inputSchema: SuggestConversionRateInputSchema,
    outputSchema: SuggestConversionRateOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
