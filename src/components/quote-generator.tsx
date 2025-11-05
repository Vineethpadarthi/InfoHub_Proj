"use client";

import { useState, useEffect } from "react";
import { RefreshCw, Quote as QuoteIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { quotes } from "@/lib/quotes";

export default function QuoteGenerator() {
  const [currentQuote, setCurrentQuote] = useState("");

  const getNewQuote = () => {
    // Ensure the new quote is different from the current one if possible
    let newQuote = currentQuote;
    if (quotes.length > 1) {
      while (newQuote === currentQuote) {
        const randomIndex = Math.floor(Math.random() * quotes.length);
        newQuote = quotes[randomIndex];
      }
    } else {
      newQuote = quotes[0] || "";
    }
    setCurrentQuote(newQuote);
  };
  
  useEffect(() => {
    // Set initial quote on client-side to avoid hydration mismatch from Math.random()
    if (quotes.length > 0) {
      const randomIndex = Math.floor(Math.random() * quotes.length);
      setCurrentQuote(quotes[randomIndex]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!currentQuote) {
    return <div className="flex-grow flex items-center justify-center"><p>Loading a quote for you...</p></div>;
  }

  const [quoteText, author] = currentQuote.split(" - ");

  return (
    <div className="space-y-4 text-center flex flex-col justify-between h-full">
      <div className="flex-grow flex items-center justify-center">
        <Card className="bg-transparent border-0 shadow-none w-full animate-in fade-in-50">
          <CardContent className="p-6">
            <QuoteIcon className="mx-auto h-8 w-8 text-muted-foreground mb-4" />
            <blockquote className="text-xl md:text-2xl font-medium text-foreground">
              “{quoteText}”
            </blockquote>
            {author && (
              <cite className="mt-4 block text-base font-semibold text-primary not-italic">
                - {author}
              </cite>
            )}
          </CardContent>
        </Card>
      </div>
      <div className="pb-8">
        <Button onClick={getNewQuote}>
          <RefreshCw className="mr-2 h-4 w-4" />
          New Quote
        </Button>
      </div>
    </div>
  );
}
