/** Exibe uma nota de 0 a 5 em estrelas, com suporte a meia estrela. */
export default function StarRating({
  nota,
  size = 16,
  showNumber = true,
}: {
  nota: number | null;
  size?: number;
  showNumber?: boolean;
}) {
  if (nota === null || nota === undefined) {
    return <span className="text-xs text-ink-faint">sem nota</span>;
  }

  const estrelas = [1, 2, 3, 4, 5];
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-flex">
        {estrelas.map((i) => {
          const preenchimento = Math.max(0, Math.min(1, nota - (i - 1)));
          return <Estrela key={i} fill={preenchimento} size={size} />;
        })}
      </span>
      {showNumber && (
        <span className="text-sm font-semibold text-ink-soft">
          {nota.toFixed(1)}
        </span>
      )}
    </span>
  );
}

function Estrela({ fill, size }: { fill: number; size: number }) {
  const id = `star-${Math.round(fill * 100)}-${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0">
      <defs>
        <linearGradient id={id}>
          <stop offset={`${fill * 100}%`} stopColor="#E0A106" />
          <stop offset={`${fill * 100}%`} stopColor="#D9D1C4" />
        </linearGradient>
      </defs>
      <path
        d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9L12 2.5z"
        fill={`url(#${id})`}
      />
    </svg>
  );
}
