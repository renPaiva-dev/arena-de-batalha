import { Jogador } from "../modelos/Jogador.js";
import { ModoBatalha } from "../batalhas/ModoBatalha.js";
import { Duelo } from "../batalhas/Duelo.js";
import { Sobrevivencia } from "../batalhas/Sobrevivencia.js";
import { Coroa } from "../batalhas/Coroa.js";
import { Equipes } from "../batalhas/Equipes.js";

export type ModoId = "duelo" | "sobrevivencia" | "coroa" | "equipes";

export type ConfigBatalha =
    | { modo: "duelo"; jogador1: Jogador; jogador2: Jogador; limiteTurnos?: number }
    | { modo: "sobrevivencia"; heroi: Jogador; ondas: Jogador[]; limiteTurnos?: number }
    | { modo: "coroa"; participantes: Jogador[]; limiteTurnos?: number }
    | { modo: "equipes"; equipeA: Jogador[]; equipeB: Jogador[]; limiteTurnos?: number };

export class FabricaBatalhas {
    static criar(config: ConfigBatalha): ModoBatalha {
        switch (config.modo) {
            case "duelo":
                return new Duelo(config.jogador1, config.jogador2, config.limiteTurnos);
            case "sobrevivencia":
                return new Sobrevivencia(config.heroi, config.ondas, config.limiteTurnos);
            case "coroa":
                return new Coroa(config.participantes, config.limiteTurnos);
            case "equipes":
                return new Equipes(config.equipeA, config.equipeB, config.limiteTurnos);
            default:
                throw new Error("Modo de batalha desconhecido.");
        }
    }

    static participantes(config: ConfigBatalha): Jogador[] {
        switch (config.modo) {
            case "duelo":
                return [config.jogador1, config.jogador2];
            case "sobrevivencia":
                return [config.heroi].concat(config.ondas);
            case "coroa":
                return config.participantes.slice();
            case "equipes":
                return config.equipeA.concat(config.equipeB);
        }
    }
}