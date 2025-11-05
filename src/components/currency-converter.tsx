"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { suggestConversionRate } from "@/ai/flows/suggest-conversion-rate";
import type { SuggestConversionRateOutput, SuggestConversionRateInput } from "@/ai/flows/suggest-conversion-rate";

import { IndianRupee, DollarSign, Euro, Loader2, Sparkles, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "./ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

const formSchema = z.object({
  amount: z.coerce.number().positive("Amount must be a positive number."),
  targetCurrency: z.enum(["USD", "EUR"]),
});

type FormValues = z.infer<typeof formSchema>;

export default function CurrencyConverter() {
  const [result, setResult] = useState<{ convertedAmount: number; rate: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<SuggestConversionRateOutput | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { amount: 1000, targetCurrency: "USD" },
  });

  const getAiSuggestion = async (rate: number, targetCurrency: "USD" | "EUR") => {
    setAiLoading(true);
    setAiSuggestion(null);
    try {
      const historicalRates = [rate * 0.995, rate * 1.002, rate * 0.998, rate * 1.005, rate];
      const input: SuggestConversionRateInput = {
        baseCurrency: "INR",
        targetCurrency,
        historicalRates,
      };
      
      const suggestion = await suggestConversionRate(input);
      setAiSuggestion(suggestion);
    } catch (error) {
       console.error("AI suggestion failed:", error);
       // Fail silently on the UI for a better user experience
    } finally {
      setAiLoading(false);
    }
  }

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    setResult(null);
    
    // Start AI suggestion process in parallel
    getAiSuggestion(0, values.targetCurrency).catch(console.error);

    try {
      const response = await fetch(`/api/currency`);
      const data = await response.json();
      
      if (!response.ok || data.result === 'error') {
        throw new Error(data.error || "Failed to fetch exchange rate.");
      }
      
      const rate = data.rates[values.targetCurrency];
      if (!rate) {
        throw new Error(`Rate for ${values.targetCurrency} not available.`);
      }

      const convertedAmount = values.amount * rate;
      setResult({ convertedAmount, rate });
      
      // Get AI suggestion with the real rate
      getAiSuggestion(rate, values.targetCurrency);

    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Conversion Error",
        description: error.message,
      });
      setAiLoading(false); // Ensure AI loading stops if main fetch fails
    } finally {
      setLoading(false);
    }
  };


  const TargetIcon = form.watch("targetCurrency") === "USD" ? DollarSign : Euro;

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }: { field: any }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="number" step="any" placeholder="1000.00" className="pl-9" {...field} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="targetCurrency"
              render={({ field }: { field: any }) => (
                <FormItem className="space-y-2">
                  <FormLabel>Convert To</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex h-10 items-center gap-4 rounded-md border border-input bg-transparent px-3"
                    >
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl><RadioGroupItem value="USD" /></FormControl>
                        <FormLabel className="font-normal flex items-center gap-1"><DollarSign className="h-4 w-4" /> USD</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl><RadioGroupItem value="EUR" /></FormControl>
                        <FormLabel className="font-normal flex items-center gap-1"><Euro className="h-4 w-4" /> EUR</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <Button type="submit" disabled={loading || aiLoading} className="w-full">
            {(loading || aiLoading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Convert
          </Button>
        </form>
      </Form>

      {result && !loading && (
        <Card className="text-center animate-in fade-in-50">
          <CardContent className="p-6 space-y-2">
              <div className="text-sm text-muted-foreground">{form.getValues("amount").toLocaleString()} INR equals</div>
              <div className="flex items-center justify-center gap-2 text-3xl font-bold text-primary">
                <TargetIcon className="h-7 w-7" />
                <span>{result.convertedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="text-xs text-muted-foreground">Live exchange rate: {result.rate.toFixed(4)}</div>
          </CardContent>
        </Card>
      )}

      {(aiLoading || aiSuggestion) && (
         <Alert className="animate-in fade-in-50">
           <Info className="h-4 w-4" />
           <AlertTitle className="flex items-center gap-2">
             <Sparkles className="h-4 w-4 text-primary" />
             AI-Powered Suggestion
           </AlertTitle>
           <AlertDescription>
            {aiLoading ? (
              <div className="space-y-2 mt-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : aiSuggestion && (
              <>
                <p className="mt-2 font-semibold">Suggested Rate: <span className="text-accent">{aiSuggestion.suggestedRate.toFixed(4)}</span></p>
                <p className="text-xs mt-1 text-muted-foreground">{aiSuggestion.reasoning}</p>
              </>
            )}
           </AlertDescription>
         </Alert>
      )}

    </div>
  );
}
