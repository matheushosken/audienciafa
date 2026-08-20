import { NextResponse } from "next/server";

const API_URL =
  "https://painel.brasilstream.com.br/real-time-json/7dwmx9otx5calk8f7hrl0yksgpfmntmk/real-time-json.json";

export async function GET() {
  try {
    const response = await fetch(API_URL, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Falha ao consultar audiência" },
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
      { error: "Não foi possível consultar a API de audiência" },
      { status: 502 }
    );
  }
}
