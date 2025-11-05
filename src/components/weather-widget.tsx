"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import type { WeatherData } from "@/lib/types";

import { Search, Thermometer, Wind, Droplets, CloudSun, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Skeleton } from "./ui/skeleton";

const formSchema = z.object({
  city: z.string().min(2, "City name must be at least 2 characters."),
});

export default function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { city: "" },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true);
    setWeather(null);
    try {
      const response = await fetch(`/api/weather?city=${values.city}`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "An error occurred");
      }
      
      setWeather(data);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error Fetching Weather",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start gap-2">
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem className="flex-grow">
                <FormControl>
                  <Input placeholder="Enter a city name..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={loading} size="icon">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            <span className="sr-only">Search</span>
          </Button>
        </form>
      </Form>

      {loading && <WeatherSkeleton />}

      {weather && (
        <Card className="animate-in fade-in-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <CloudSun className="text-primary" />
              <span>{weather.name}</span>
            </CardTitle>
            <CardDescription className="capitalize pt-1">{weather.weather[0].description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-lg">
              <div className="flex items-center gap-2 rounded-lg bg-secondary p-3">
                <Thermometer className="h-6 w-6 text-red-500" />
                <span className="font-semibold">{Math.round(weather.main.temp)}°C</span>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-secondary p-3">
                <Wind className="h-6 w-6 text-accent" />
                <span className="font-semibold">{weather.wind.speed} m/s</span>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-secondary p-3">
                <Droplets className="h-6 w-6 text-primary" />
                <span className="font-semibold">{weather.main.humidity}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function WeatherSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-5 w-32 mt-1" />
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </CardContent>
    </Card>
  )
}
