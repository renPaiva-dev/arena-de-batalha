import { ModoBatalha } from "../batalhas/ModoBatalha.js";
import { Sobrevivencia } from "../batalhas/Sobrevivencia.js";
import { Coroa } from "../batalhas/Coroa.js";
import { Jogador } from "../modelos/Jogador.js";

/** Lê getters públicos dos modos para mostrar o andamento. Não decide nada sobre a batalha. */
export function descreverEstado(batalha: ModoBatalha): string {
    let frases = [`Turno ${batalha.turno} de ${batalha.limiteTurnos}.`];
    if (batalha instanceof Sobrevivencia) {
        frases.push(`Ondas vencidas: ${batalha.ondasVencidas} de ${batalha.totalOndas}.`);
    }
    if (batalha instanceof Coroa) {
        frases.push(batalha.portador == null
            ? "A coroa ainda não tem portador."
            : `Portador da coroa: ${batalha.portador.nome}.`);
    }
    return frases.join(" ");
}

export function portadorDe(batalha: ModoBatalha): Jogador | null {
    return batalha instanceof Coroa ? batalha.portador : null;
}