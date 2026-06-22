import { statusInfo } from "@/lib/constants";
import type { StatusLeitura } from "@/lib/types";

export default function StatusBadge({
  status,
  className = "",
}: {
  status: StatusLeitura;
  className?: string;
}) {
  const info = statusInfo(status);
  return (
    <span className={`badge ${info.badge} ${className}`}>{info.label}</span>
  );
}

/** Tarja vertical colorida usada no canto do card (estilo Skoob). */
export function StatusTag({ status }: { status: StatusLeitura }) {
  const info = statusInfo(status);
  return (
    <span
      aria-label={info.label}
      title={info.label}
      className="absolute left-2 top-0 h-7 w-5 rounded-b-[3px] shadow-sm"
      style={{ backgroundColor: info.cor }}
    />
  );
}
