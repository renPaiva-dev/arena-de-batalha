import { ModoBatalha } from "../batalhas/ModoBatalha.js";
import { Sobrevivencia } from "../batalhas/Sobrevivencia.js";
import { Coroa } from "../batalhas/Coroa.js";
import { Equipes } from "../batalhas/Equipes.js";
import { Jogador } from "../modelos/Jogador.js";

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
    if (batalha instanceof Equipes) {
        frases.push(`Equipe A: ${contarVivos(batalha.equipeA)} de pé. Equipe B: ${contarVivos(batalha.equipeB)} de pé.`);
    }
    return frases.join(" ");
}

export function equipeDe(batalha: ModoBatalha, jogador: Jogador): string | null {
    if (!(batalha instanceof Equipes)) {
        return null;
    }
    if (batalha.equipeA.indexOf(jogador) != -1) {
        return "Equipe A";
    }
    if (batalha.equipeB.indexOf(jogador) != -1) {
        return "Equipe B";
    }
    return null;
}

export function portadorDe(batalha: ModoBatalha): Jogador | null {
    return batalha instanceof Coroa ? batalha.portador : null;
}

function contarVivos(jogadores: Jogador[]): number {
    let total = 0;
    for (let i = 0; i < jogadores.length; i++) {
        if (jogadores[i].estaVivo()) {
            total++;
        }
    }
    return total;
}
