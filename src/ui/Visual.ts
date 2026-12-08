/** Só apresentação: glifos e limiares visuais. Nenhuma regra do jogo mora aqui. */

// \uFE0E força o desenho em texto (sem emoji colorido) nos sistemas que oferecem os dois.
const GLIFOS = new Map<string, string>([
    ["ataque", "\u2694\uFE0E"],
    ["habilidade", "\u2726"],
    ["descanso", "\u263E"],
    ["coroa", "\u265B"]
]);

export function glifoDoTipo(tipo: string): string {
    return GLIFOS.get(tipo) ?? "\u2022";
}

/** Classe CSS segura a partir do `tipo` de um ResultadoAcao. */
export function classeDoTipo(tipo: string): string {
    return "tipo-" + tipo.toLowerCase().replace(/[^a-z0-9-]/g, "");
}

// Abaixo desta fração da vida máxima o card ganha o alerta visual de vida baixa.
const LIMITE_VIDA_BAIXA = 0.3;

export function vidaBaixa(vida: number, vidaMaxima: number): boolean {
    return vida > 0 && vidaMaxima > 0 && vida / vidaMaxima <= LIMITE_VIDA_BAIXA;
}