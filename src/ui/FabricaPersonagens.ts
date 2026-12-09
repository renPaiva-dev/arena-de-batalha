import { Jogador } from "../modelos/Jogador.js";
import { Guerreiro } from "../modelos/Guerreiro.js";
import { Mago } from "../modelos/Mago.js";
import { Arqueiro } from "../modelos/Arqueiro.js";
import { Paladino } from "../modelos/Paladino.js";
import { Cronomante } from "../modelos/Cronomante.js";
import { Necromante } from "../modelos/Necromante.js";

export type ClasseId = "guerreiro" | "mago" | "arqueiro" | "paladino" | "cronomante" | "necromante";

export interface CampoExtra {
    chave: string;
    rotulo: string;
    dica: string;
}

export interface FichaPersonagem {
    classe: ClasseId;
    nome: string;
    vida: number;
    forcaAtaque: number;
    extras: Record<string, number>;
}

export const CAMPOS_EXTRAS: Record<ClasseId, CampoExtra[]> = {
    guerreiro: [{ chave: "bonusAtaque", rotulo: "Bônus de ataque", dica: "0 ou mais" }],
    mago: [{ chave: "energia", rotulo: "Energia inicial", dica: "0 a 100" }],
    arqueiro: [{ chave: "chanceCritico", rotulo: "Chance de crítico", dica: "0 a 1, ex.: 0.25" }],
    paladino: [{ chave: "reducaoDano", rotulo: "Redução de dano", dica: "0 a 0.5, ex.: 0.2" }],
    cronomante: [],
    necromante: [{ chave: "energia", rotulo: "Energia inicial", dica: "0 a 100" }]
};

export class FabricaPersonagens {
    static criar(ficha: FichaPersonagem, id: number): Jogador {
        let extras = ficha.extras;
        switch (ficha.classe) {
            case "guerreiro":
                return new Guerreiro(id, ficha.nome, ficha.vida, ficha.forcaAtaque, extras["bonusAtaque"]);
            case "mago":
                return new Mago(id, ficha.nome, ficha.vida, ficha.forcaAtaque, extras["energia"]);
            case "arqueiro":
                return new Arqueiro(id, ficha.nome, ficha.vida, ficha.forcaAtaque, extras["chanceCritico"]);
            case "paladino":
                return new Paladino(id, ficha.nome, ficha.vida, ficha.forcaAtaque, extras["reducaoDano"]);
            case "cronomante":
                return new Cronomante(id, ficha.nome, ficha.vida, ficha.forcaAtaque);
            case "necromante":
                return new Necromante(id, ficha.nome, ficha.vida, ficha.forcaAtaque, extras["energia"]);
            default:
                throw new Error("Classe de personagem desconhecida.");
        }
    }
}