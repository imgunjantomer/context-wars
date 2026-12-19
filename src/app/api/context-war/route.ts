import { NextRequest, NextResponse } from "next/server";
import { RequestSchema, evaluateContextWar } from "@/app/lib/evaluator";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsedInput = RequestSchema.safeParse(body);

    if (!parsedInput.success) {
      return NextResponse.json(
        { error: "Invalid request payload", details: parsedInput.error.flatten() },
        { status: 400 }
      );
    }

    const result = await evaluateContextWar(parsedInput.data);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    console.error("Context War API Error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}