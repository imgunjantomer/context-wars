import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

export const RequestSchema = z.object({
  case_id: z.string().min(1),
  question: z.string().min(1),
  documents: z
    .array(
      z.object({
        id: z.string().min(1),
        text: z.string().min(1),
      })
    )
    .min(1),
});

export const ResponseSchema = z.object({
  decision: z.enum(["eligible", "ineligible", "insufficient_info"]),
  evidence: z.array(z.string()).min(1).max(5),
});

export type ContextWarRequest = z.infer<typeof RequestSchema>;
export type ContextWarResponse = z.infer<typeof ResponseSchema>;

export async function evaluateContextWar(
  input: ContextWarRequest
): Promise<ContextWarResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing in environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const docsFormatted = input.documents
    .map((d) => `[${d.id}]: ${d.text}`)
    .join("\n");

  const validIds = new Set(input.documents.map((d) => d.id));

  const prompt = `You are a campus placement office eligibility evaluator.
Analyze the question and all provided documents carefully.

Rules:
1. A FINAL policy replaces its DRAFT policy.
2. An OFFICIAL correction replaces an earlier record.
3. A single proven disqualifier is enough to rule the student "ineligible".
4. If required evidence is missing, or two records of equal authority conflict, return "insufficient_info".
5. Select the SMALLEST set of document IDs (1 to 5 distinct IDs ONLY) that strictly proves your decision. Do NOT include unrelated, superseded draft, or redundant records.

Case ID: ${input.case_id}
Question: ${input.question}

Documents:
${docsFormatted}

Respond ONLY with valid JSON in this exact format:
{
  "decision": "eligible" | "ineligible" | "insufficient_info",
  "evidence": ["ID1", "ID2"]
}`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0,
    },
  });

  const rawText = response.text?.trim() ?? "{}";
  const parsed = JSON.parse(rawText);

  const rawEvidence: string[] = Array.isArray(parsed.evidence)
    ? parsed.evidence
    : [];
  const cleanEvidence = Array.from(new Set(rawEvidence))
    .filter((id) => validIds.has(id))
    .slice(0, 5);

  if (cleanEvidence.length === 0) {
    cleanEvidence.push(input.documents[0].id);
  }

  return ResponseSchema.parse({
    decision: parsed.decision,
    evidence: cleanEvidence,
  });
}