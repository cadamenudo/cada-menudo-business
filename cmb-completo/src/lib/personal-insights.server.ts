import { GatewayError, PaymentRequiredError, RateLimitError, streamResponse } from "@lovable.dev/ai-gateway";
import { z } from "zod";
import { PERSONAL_MONTHS, summarizeFinances } from "./personal-finance";

const insightsSchema = z.object({
  summary: z.string(),
  observations: z
    .array(
      z.object({
        title: z.string(),
        detail: z.string(),
        tone: z.enum(["positive", "attention", "neutral"]),
      }),
    )
    .min(1),
});

export type PersonalInsights = z.infer<typeof insightsSchema>;
export type PersonalInsightsResult = { ok: true; insights: PersonalInsights } | { ok: false; message: string };

const INSTRUCTIONS = `Eres un asesor de finanzas personales de la app Cada Menudo Personal.
Recibes los ingresos, gastos y ahorros mensuales de una persona y un resumen ya calculado.
Escribe en español claro y cercano, sin jerga. Usa solo las cifras que recibes; no inventes datos ni categorías.
Escribe los importes como $5,000.00 (signo de dólar, coma de miles, punto decimal) y los porcentajes con un decimal, como 9.8%.
Devuelve un resumen de una o dos frases y entre 3 y 4 observaciones: tendencias que se ven en los meses y una recomendación concreta.
Cada observación lleva un título corto (máximo 6 palabras), un detalle de una o dos frases con cifras, y un tono:
"positive" si es una buena señal, "attention" si conviene vigilarlo, "neutral" si es solo informativo.`;

export async function generatePersonalInsights(): Promise<PersonalInsightsResult> {
  const figures = { months: PERSONAL_MONTHS, summary: summarizeFinances(PERSONAL_MONTHS), currency: "USD" };
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: INSTRUCTIONS,
      input: JSON.stringify(figures),
      reasoning: { effort: "low" },
      text: {
        format: {
          type: "json_schema",
          name: "personal_insights",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            required: ["summary", "observations"],
            properties: {
              summary: { type: "string" },
              observations: {
                type: "array",
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["title", "detail", "tone"],
                  properties: {
                    title: { type: "string" },
                    detail: { type: "string" },
                    tone: { type: "string", enum: ["positive", "attention", "neutral"] },
                  },
                },
              },
            },
          },
        },
      },
    });

    let text = "";
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") text += event.delta;
    }
    const parsed = insightsSchema.safeParse(JSON.parse(text));
    if (!parsed.success) {
      console.error("personal insights: unexpected shape", parsed.error.message);
      return { ok: false, message: "La IA devolvió una respuesta que no pudimos leer. Inténtalo de nuevo." };
    }
    return { ok: true, insights: parsed.data };
  } catch (error) {
    if (error instanceof GatewayError) {
      console.error("personal insights: gateway error", JSON.stringify(error.toJSON()));
      if (error instanceof PaymentRequiredError) {
        return { ok: false, message: "No quedan créditos de IA para generar las observaciones." };
      }
      if (error instanceof RateLimitError) {
        return { ok: false, message: "Hay muchas solicitudes en este momento. Espera un poco e inténtalo otra vez." };
      }
    } else {
      console.error("personal insights: failed", error);
    }
    return { ok: false, message: "No pudimos generar las observaciones. Inténtalo de nuevo." };
  }
}
