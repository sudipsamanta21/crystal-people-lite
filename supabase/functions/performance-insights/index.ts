
const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
    // CORS
    if (req.method === "OPTIONS") {
        return new Response("ok", {
            headers: corsHeaders,
        });
    }

    try {
        if (req.method !== "POST") {
            return new Response(
                JSON.stringify({
                    success: false,
                    error: "Method not allowed",
                }),
                {
                    status: 405,
                    headers: {
                        ...corsHeaders,
                        "Content-Type": "application/json",
                    },
                }
            );
        }

        // Get Gemini API key from Supabase Secrets
        const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");

        if (!GEMINI_API_KEY) {
            throw new Error("GEMINI_API_KEY is not configured in Supabase Secrets");
        }

        // Read request body
        const {
            employee_name,
            quality,
            attendance,
            teamwork,
            comment,
        } = await req.json();

        // Validate input
        if (
            !employee_name ||
            !Number.isInteger(quality) ||
            !Number.isInteger(attendance) ||
            !Number.isInteger(teamwork) ||
            quality < 1 || quality > 5 ||
            attendance < 1 || attendance > 5 ||
            teamwork < 1 || teamwork > 5 ||
            typeof comment !== "string" ||
            !comment.trim()
        ) {
            return new Response(
                JSON.stringify({
                    success: false,
                    error: "Invalid review data",
                }),
                {
                    status: 400,
                    headers: {
                        ...corsHeaders,
                        "Content-Type": "application/json",
                    },
                }
            );
        }

        const averageScore =
            (quality + attendance + teamwork) / 3;

        // AI Prompt
        const prompt = `
You are an experienced HR performance analysis assistant.

Analyze this employee performance review.

Employee Name: ${employee_name}

Performance Scores:
Output Quality: ${quality}/5
Attendance: ${attendance}/5
Teamwork: ${teamwork}/5

Manager Feedback:
${comment}

Average Score: ${averageScore.toFixed(2)}/5

Generate a professional and constructive performance report.

Include:

1. Overall Performance Summary
2. Key Strengths
3. Areas for Improvement
4. Actionable Recommendations
5. Final Performance Assessment

Rules:
- Use simple professional English.
- Be supportive and constructive.
- Do not invent achievements or facts.
- Base the analysis only on the provided scores and feedback.
- Keep the report concise and useful.
`;

        // Call Gemini API
        const geminiResponse = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": GEMINI_API_KEY,
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: prompt,
                                },
                            ],
                        },
                    ],
                    generationConfig: {
                        temperature: 0.4,
                        maxOutputTokens: 1200,
                    },
                }),
            }
        );

        const geminiData = await geminiResponse.json();
        console.log(
            "Gemini HTTP Status:",
            geminiResponse.status
        );

        console.log(
            "Gemini Response:",
            JSON.stringify(geminiData)
        );
        // Check Gemini API error
        if (!geminiResponse.ok) {
            throw new Error(
                geminiData.error?.message ||
                `Gemini API failed with status ${geminiResponse.status}`
            );
        }
        // Check candidates
        const candidate = geminiData.candidates?.[0];

        if (!candidate) {
            const reason =
                geminiData.promptFeedback?.blockReason ||
                "Gemini returned no candidates";
            throw new Error(reason);
        }
        // Check finish reason
        if (candidate.finishReason === "SAFETY") {
            throw new Error(
                "Gemini blocked the response due to safety filtering."
            );
        }
        // Extract AI text
        const insight = candidate.content?.parts
            ?.map((part: { text?: string }) => part.text || "")
            .join("")
            .trim();
        if (!insight) {
            throw new Error(
                `Gemini returned empty text. Finish reason: ${
                    candidate.finishReason || "Unknown"
                }`
            );
        }
        // Successful response
        return new Response(
            JSON.stringify({
                success: true,
                insight: insight,
                averageScore: Number(averageScore.toFixed(2)),
            }),
            {
                status: 200,
                headers: {
                    ...corsHeaders,
                    "Content-Type": "application/json",
                },
            }
        );
    } catch (error) {
        console.error(
            "Performance Insight Error:",
            error
        );
        return new Response(
            JSON.stringify({
                success: false,
                error: error instanceof Error
                    ? error.message
                    : "Internal server error",
            }),
            {
                status: 500,
                headers: {
                    ...corsHeaders,
                    "Content-Type": "application/json",
                },
            }
        );
    }
});