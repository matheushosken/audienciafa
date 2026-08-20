import { NextResponse } from "next/server";

const API_URL =
  "https://api.brasilstream.com.br/v2/musica-agora/1144621009/json.json";

export async function GET() {
  try {
    const response = await fetch(API_URL, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Falha ao consultar música" },
        { status: 502 }
      );
    }

    const data = await response.json();

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível consultar a API de música" },
      { status: 502 }
    );
  }
}
