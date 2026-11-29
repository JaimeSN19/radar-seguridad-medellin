import { NextResponse } from "next/server";
import hurtos from "@/data/hurto_medellin_limpio.json";

export async function GET() {
  try {
    return NextResponse.json(hurtos, {
      headers: {
        "Cache-Control": "s-maxage=600, stale-while-revalidate",
      },
    });
  } catch (error) {
    console.error("No fue posible responder con los datos de hurtos.", error);
    return NextResponse.json(
      { error: "No fue posible cargar los datos de hurtos." },
      { status: 500 },
    );
  }
}
