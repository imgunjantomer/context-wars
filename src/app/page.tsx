"use client";

import { useState } from "react";

const DEMO_PAYLOAD = {
  case_id: "demo-nexa-01",
  question: "Is Asha eligible for the Nexa campus placement drive?",
  documents: [
    {
      id: "D1",
      text: "FINAL Policy: Nexa requires a CGPA of at least 7.0 and zero active backlogs.",
    },
    {
      id: "D2",
      text: "DRAFT Policy: Nexa requires a CGPA of at least 7.5.",
    },
    {
      id: "D3",
      text: "Official Academic Record: Asha has a 7.2 CGPA.",
    },
    {
      id: "D4",
      text: "Notice: The placement orientation will be held in Auditorium B at 10 AM.",
    },
    {
      id: "D5",
      text: "Official Exam Cell Record: Asha has zero active backlogs.",
    },
  ],
};

type ApiResult = {
  decision?: "eligible" | "ineligible" | "insufficient_info";
  evidence?: string[];
  error?: string;
};

export default function Home() {
  const [payloadText, setPayloadText] = useState(
    JSON.stringify(DEMO_PAYLOAD, null, 2)
  );
  const [result, setResult] = useState<ApiResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleEvaluate = async () => {
    setLoading(true);
    setResult(null);
    try {
      const parsed = JSON.parse(payloadText);
      const res = await fetch("/api/context-war", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setResult({
        error:
          err instanceof Error
            ? err.message
            : "Invalid JSON or request failed.",
      });
    } finally {
      setLoading(false);
    }
  };

  const badgeColor =
    result?.decision === "eligible"
      ? "bg-emerald-100 text-emerald-800 border-emerald-300"
      : result?.decision === "ineligible"
      ? "bg-red-100 text-red-800 border-red-300"
      : "bg-amber-100 text-amber-800 border-amber-300";

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">
            Context War — Placement Eligibility Agent
          </h1>
          <p className="text-slate-600 text-sm">
            Evaluates student eligibility via{" "}
            <code className="bg-slate-200 px-1.5 py-0.5 rounded text-xs">
              POST /api/context-war
            </code>{" "}
            using the minimal set of 1–5 authoritative evidence records.
          </p>
        </header>

        <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between">
            <label
              htmlFor="payload"
              className="text-sm font-semibold text-slate-700"
            >
              Input JSON (case_id, question, documents)
            </label>
            <button
              type="button"
              onClick={() => setPayloadText(JSON.stringify(DEMO_PAYLOAD, null, 2))}
              className="text-xs text-blue-600 hover:underline font-medium"
            >
              Reset Demo Case
            </button>
          </div>

          <textarea
            id="payload"
            rows={14}
            value={payloadText}
            onChange={(e) => setPayloadText(e.target.value)}
            className="w-full font-mono text-xs bg-slate-950 text-slate-100 p-4 rounded-lg border border-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            type="button"
            onClick={handleEvaluate}
            disabled={loading}
            className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-semibold rounded-lg transition cursor-pointer"
          >
            {loading ? "Evaluating..." : "Run Evaluation"}
          </button>
        </section>

        {result && (
          <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-700">
              API Response
            </h2>

            {result.error ? (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                {result.error}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-600 font-medium">
                    Decision:
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${badgeColor}`}
                  >
                    {result.decision}
                  </span>
                </div>

                <div className="space-y-2">
                  <span className="text-sm text-slate-600 font-medium block">
                    Minimal Evidence IDs ({result.evidence?.length ?? 0}/5):
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {result.evidence?.map((id) => (
                      <span
                        key={id}
                        className="px-3 py-1 bg-slate-100 border border-slate-300 text-slate-800 rounded-md font-mono text-xs font-semibold"
                      >
                        {id}
                      </span>
                    ))}
                  </div>
                </div>

                <pre className="bg-slate-950 text-emerald-400 p-4 rounded-lg text-xs font-mono overflow-x-auto">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}