import Image from "next/image";

/** Capa do livro com fallback elegante quando não há imagem. */
export default function CapaLivro({
  src,
  titulo,
  autor,
  priority = false,
  sizes = "(max-width: 640px) 33vw, 200px",
}: {
  src: string | null;
  titulo: string;
  autor?: string | null;
  priority?: boolean;
  sizes?: string;
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={`Capa de ${titulo}`}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    );
  }

  // Placeholder "capa de papel" quando não há imagem.
  // A cor varia conforme o título para dar variedade à estante.
  const tema = TEMAS_CAPA[hash(titulo) % TEMAS_CAPA.length];
  return (
    <div
      className="flex h-full w-full flex-col justify-between p-3"
      style={{ background: tema.bg }}
    >
      <span
        className="self-end text-[10px] font-medium uppercase tracking-widest"
        style={{ color: tema.accent }}
      >
        Jesse
      </span>
      <div>
        <p className="line-clamp-4 font-serif text-sm font-semibold leading-tight text-ink">
          {titulo}
        </p>
        {autor && (
          <p className="mt-1 line-clamp-2 text-[11px] text-ink-faint">{autor}</p>
        )}
      </div>
    </div>
  );
}

const TEMAS_CAPA = [
  { bg: "linear-gradient(135deg,#F6DCCF,#FBEEE8)", accent: "#C2562E" },
  { bg: "linear-gradient(135deg,#E3EDE4,#F1F6F1)", accent: "#3B945E" },
  { bg: "linear-gradient(135deg,#FBEFCF,#FBF6E6)", accent: "#B98306" },
  { bg: "linear-gradient(135deg,#E2E6EF,#F1F3F8)", accent: "#5B6B86" },
  { bg: "linear-gradient(135deg,#EFDFE8,#F8F0F4)", accent: "#9A4B72" },
  { bg: "linear-gradient(135deg,#F3ECE0,#FBF8F2)", accent: "#8C7A5C" },
];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}
