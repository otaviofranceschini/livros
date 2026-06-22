import { NextResponse, type NextRequest } from "next/server";
import { buscarGoogleBooks } from "@/lib/google-books";
import { createClient } from "@/lib/supabase/server";
import { DEMO_MODE } from "@/lib/demo";

/** GET /api/books/search?q=... — proxy autenticado para o Google Books. */
export async function GET(request: NextRequest) {
  // Exige login (a rota é protegida pelo middleware, mas reforçamos aqui).
  // No modo demo não há login, então liberamos a busca.
  if (!DEMO_MODE) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }
  }

  const q = request.nextUrl.searchParams.get("q") ?? "";
  if (!q.trim()) {
    return NextResponse.json({ resultados: [] });
  }

  try {
    const resultados = await buscarGoogleBooks(q);
    return NextResponse.json({ resultados });
  } catch (e) {
    const error =
      e instanceof Error ? e.message : "Falha ao consultar o Google Books.";
    return NextResponse.json({ error, resultados: [] }, { status: 502 });
  }
}
