import { createServerFn } from "@tanstack/react-start";
import { generatePersonalInsights } from "./personal-insights.server";

// Takes no input: the figures are read on the server, so callers cannot send their own prompt.
export const getPersonalInsights = createServerFn({ method: "POST" }).handler(async () => generatePersonalInsights());
