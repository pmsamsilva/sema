import { CATEGORIAS_PRAZO, type CategoriaPrazo } from "./types";

function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseISODate(value: string): Date {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function stripTime(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// Domingo de Páscoa via algoritmo de Gauss (calendário gregoriano) — usado
// para localizar os feriados móveis (Carnaval, Sexta-feira Santa, Corpus
// Christi) em qualquer ano.
function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

const holidaysCache = new Map<number, Set<string>>();

// Feriados nacionais fixos + móveis observados pela administração pública.
// Não inclui feriados/pontos facultativos municipais específicos de
// Sorocaba, que variam ano a ano e não têm uma fonte fixa para calcular.
function nationalHolidays(year: number): Set<string> {
  const cached = holidaysCache.get(year);
  if (cached) return cached;

  const dates: Date[] = [
    new Date(year, 0, 1), // Confraternização Universal
    new Date(year, 3, 21), // Tiradentes
    new Date(year, 4, 1), // Dia do Trabalho
    new Date(year, 8, 7), // Independência
    new Date(year, 9, 12), // Nossa Senhora Aparecida
    new Date(year, 10, 2), // Finados
    new Date(year, 10, 15), // Proclamação da República
    new Date(year, 11, 25), // Natal
  ];
  if (year >= 2024) {
    dates.push(new Date(year, 10, 20)); // Dia Nacional de Zumbi e da Consciência Negra
  }

  const easter = easterSunday(year);
  const fromEaster = (offsetDays: number) => {
    const d = new Date(easter);
    d.setDate(d.getDate() + offsetDays);
    return d;
  };
  dates.push(fromEaster(-48)); // Carnaval (segunda-feira)
  dates.push(fromEaster(-47)); // Carnaval (terça-feira)
  dates.push(fromEaster(-2)); // Sexta-feira Santa
  dates.push(fromEaster(60)); // Corpus Christi

  const set = new Set(dates.map(toISODate));
  holidaysCache.set(year, set);
  return set;
}

function isBusinessDay(date: Date): boolean {
  const day = date.getDay();
  if (day === 0 || day === 6) return false;
  return !nationalHolidays(date.getFullYear()).has(toISODate(date));
}

function addBusinessDays(start: Date, days: number): Date {
  const current = new Date(start);
  let counted = 0;
  while (counted < days) {
    current.setDate(current.getDate() + 1);
    if (isBusinessDay(current)) counted++;
  }
  return current;
}

// Conta dias úteis estritamente após "from" até "to" (inclusive). Assume
// to >= from; para o sentido inverso, inverta os argumentos.
function businessDaysAfter(from: Date, to: Date): number {
  let count = 0;
  const cursor = new Date(from);
  while (cursor < to) {
    cursor.setDate(cursor.getDate() + 1);
    if (isBusinessDay(cursor)) count++;
  }
  return count;
}

export type PrazoSituacao = "dentro_prazo" | "vencendo" | "vencido";

export interface PrazoStatus {
  situacao: PrazoSituacao;
  prazoLimite: string; // ISO date (yyyy-mm-dd)
  diasUteisRestantes: number; // válido quando dentro_prazo ou vencendo (>= 0)
  diasUteisAtraso: number; // válido quando vencido (>= 1)
}

export function calcularStatusPrazo(
  dataProvocacao: string,
  categoria: CategoriaPrazo,
  hoje: Date = new Date()
): PrazoStatus {
  const inicio = stripTime(parseISODate(dataProvocacao));
  const limite = stripTime(addBusinessDays(inicio, CATEGORIAS_PRAZO[categoria].dias));
  const hojeSemHora = stripTime(hoje);

  if (limite < hojeSemHora) {
    const atraso = businessDaysAfter(limite, hojeSemHora);
    return {
      situacao: "vencido",
      prazoLimite: toISODate(limite),
      diasUteisRestantes: 0,
      diasUteisAtraso: atraso,
    };
  }

  const restantes = businessDaysAfter(hojeSemHora, limite);
  return {
    situacao: restantes <= 1 ? "vencendo" : "dentro_prazo",
    prazoLimite: toISODate(limite),
    diasUteisRestantes: restantes,
    diasUteisAtraso: 0,
  };
}
