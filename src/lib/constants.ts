import type { Formato, Localizacao, StatusLeitura } from "./types";

interface Opcao<T extends string> {
  value: T;
  label: string;
  /** classes Tailwind para a etiqueta */
  badge: string;
  /** cor sólida (hex) para usos pontuais */
  cor: string;
}

export const STATUS_OPCOES: Opcao<StatusLeitura>[] = [
  {
    value: "nao_lido",
    label: "Não lido",
    badge: "bg-status-nao_lido/15 text-ink-soft ring-1 ring-status-nao_lido/30",
    cor: "#8C8275",
  },
  {
    value: "lendo",
    label: "Lendo",
    badge: "bg-status-lendo/15 text-[#8a6400] ring-1 ring-status-lendo/40",
    cor: "#E0A106",
  },
  {
    value: "lido",
    label: "Lido",
    badge: "bg-status-lido/15 text-[#256b41] ring-1 ring-status-lido/40",
    cor: "#3B945E",
  },
  {
    value: "abandonado",
    label: "Abandonado",
    badge: "bg-status-abandonado/15 text-[#a3392c] ring-1 ring-status-abandonado/40",
    cor: "#D24B3B",
  },
];

export const LOCALIZACAO_OPCOES: Opcao<Localizacao>[] = [
  {
    value: "na_estante",
    label: "Na estante",
    badge: "bg-paper-soft text-ink-soft ring-1 ring-ink-faint/30",
    cor: "#5C5346",
  },
  {
    value: "emprestado",
    label: "Emprestado",
    badge: "bg-clay-50 text-clay-700 ring-1 ring-clay-200",
    cor: "#85371A",
  },
];

export const FORMATO_OPCOES: Opcao<Formato>[] = [
  {
    value: "fisico",
    label: "Físico",
    badge: "bg-paper-soft text-ink-soft ring-1 ring-ink-faint/30",
    cor: "#5C5346",
  },
  {
    value: "kindle",
    label: "Kindle",
    badge: "bg-paper-soft text-ink-soft ring-1 ring-ink-faint/30",
    cor: "#5C5346",
  },
];

export function statusInfo(v: StatusLeitura) {
  return STATUS_OPCOES.find((o) => o.value === v)!;
}
export function localizacaoInfo(v: Localizacao) {
  return LOCALIZACAO_OPCOES.find((o) => o.value === v)!;
}
export function formatoInfo(v: Formato) {
  return FORMATO_OPCOES.find((o) => o.value === v)!;
}
