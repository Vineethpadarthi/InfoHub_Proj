"use client";

import { CandlestickChart, CloudSun, Cuboid, Quote as QuoteIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import WeatherWidget from "@/components/weather-widget";
import CurrencyConverter from "@/components/currency-converter";
import QuoteGenerator from "@/components/quote-generator";

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex w-fit items-center gap-2 rounded-full bg-primary/10 p-2">
            <Cuboid className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold">InfoHub</CardTitle>
          <CardDescription>Your all-in-one information hub.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="weather" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="weather">
                <CloudSun className="mr-2 h-4 w-4" />
                Weather
              </TabsTrigger>
              <TabsTrigger value="currency">
                <CandlestickChart className="mr-2 h-4 w-4" />
                Currency
              </TabsTrigger>
              <TabsTrigger value="quote">
                <QuoteIcon className="mr-2 h-4 w-4" />
                Quote
              </TabsTrigger>
            </TabsList>
            <TabsContent value="weather" className="mt-6 min-h-[320px]">
              <WeatherWidget />
            </TabsContent>
            <TabsContent value="currency" className="mt-6 min-h-[320px]">
              <CurrencyConverter />
            </TabsContent>
            <TabsContent value="quote" className="mt-6 min-h-[320px]">
              <QuoteGenerator />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      <footer className="mt-8 text-center text-sm text-foreground/60">
        <p>Built for the ByteXL Coding Challenge.</p>
      </footer>
    </main>
  );
}
