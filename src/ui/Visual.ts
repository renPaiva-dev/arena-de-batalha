
const GLIFOS = new Map<string, string>([
    ["ataque", "\u2694\uFE0E"],
    ["habilidade", "\u2726"],
    ["descanso", "\u263E"],
    ["coroa", "\u265B"],
    ["apoio", "\u271A"]
]);

export function glifoDoTipo(tipo: string): string {
    return GLIFOS.get(tipo) ?? "\u2022";
}

export function classeDoTipo(tipo: string): string {
    return "tipo-" + tipo.toLowerCase().replace(/[^a-z0-9-]/g, "");
}

const LIMITE_VIDA_BAIXA = 0.3;

export function vidaBaixa(vida: number, vidaMaxima: number): boolean {
    return vida > 0 && vidaMaxima > 0 && vida / vidaMaxima <= LIMITE_VIDA_BAIXA;
}