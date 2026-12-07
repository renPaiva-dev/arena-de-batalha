import { Jogador } from "../modelos/Jogador.js";
import { ModoBatalha } from "../batalhas/ModoBatalha.js";
import { Duelo } from "../batalhas/Duelo.js";
import { Sobrevivencia } from "../batalhas/Sobrevivencia.js";
import { Coroa } from "../batalhas/Coroa.js";

export type ModoId = "duelo" | "sobrevivencia" | "coroa";

/**
 * O que a tela coletou para montar uma batalha. `limiteTurnos` vazio usa o padrão do modo.
 * Se os participantes forem inválidos (repetidos, derrotados, poucos demais...),
 * quem avisa é o domínio, pelo `validar()` de cada modo.
 */
export type ConfigBatalha =
    | { modo: "duelo"; jogador1: Jogador; jogador2: Jogador; limiteTurnos?: number }
    | { modo: "sobrevivencia"; heroi: Jogador; ondas: Jogador[]; limiteTurnos?: number }
    | { modo: "coroa"; participantes: Jogador[]; limiteTurnos?: number };

/** Único lugar da interface que dá `new` em modos de batalha. */
export class FabricaBatalhas {
    static criar(config: ConfigBatalha): ModoBatalha {
        switch (config.modo) {
            case "duelo":
                return new Duelo(config.jogador1, config.jogador2, config.limiteTurnos);
            case "sobrevivencia":
                return new Sobrevivencia(config.heroi, config.ondas, config.limiteTurnos);
            case "coroa":
                return new Coroa(config.participantes, config.limiteTurnos);
            default:
                throw new Error("Modo de batalha desconhecido.");
        }
    }
}