import Groq from "groq-sdk";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is missing from .env.local" },
        { status: 500 }
      );
    }

    const { message } = await request.json();

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Message cannot be empty." },
        { status: 400 }
      );
    }

    const groq = new Groq({ apiKey });

    const response = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      messages: [
        {
          role: "system",
          content: `You are MEGA, the Intelligent Campus Assistant of Mega College.

Help students and teachers with academic subjects, programming, college activities and website guidance.

Be friendly, professional, accurate and understandable.
Never invent college information or claim database access you do not have.
Protect private student and teacher information.`,
        },
        {
          role: "user",
          content: message,
        },
      ],
      temperature: 0.7,
      max_tokens: 1500,
    });

    return NextResponse.json({
      reply: response.choices[0].message.content || "No response generated.",
      provider: "groq",
      assistant: "MEGA",
    });

  } catch (error: unknown) {
    console.error("MEGA API ERROR:", error);

    const errorMessage =
      error instanceof Error ? error.message : "Unknown server error.";

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}