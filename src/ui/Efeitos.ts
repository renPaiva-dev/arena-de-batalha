import { Jogador } from "../modelos/Jogador.js";
import { Necromante, Servo } from "../modelos/Necromante.js";
import { ResultadoAcao } from "../modelos/ResultadoAcao.js";

export interface Instantaneo {
    vida: number;
    servos: number[];
}

export type Instantaneos = Map<number, Instantaneo>;

export interface EfeitosTurno {
    atores: Set<string>;
    variacaoVida: Map<number, number>;
    servosNovos: Map<number, number>;
    variacaoServos: Map<number, number[]>;
}

export function servosDe(jogador: Jogador): Servo[] {
    return jogador instanceof Necromante ? jogador.servos : [];
}

export function tirarInstantaneos(jogadores: Jogador[]): Instantaneos {
    let fotos: Instantaneos = new Map();
    for (let i = 0; i < jogadores.length; i++) {
        let servos = servosDe(jogadores[i]).map(servo => servo.vida);
        fotos.set(jogadores[i].id, { vida: jogadores[i].vida, servos: servos });
    }
    return fotos;
}

export function compararInstantaneos(antes: Instantaneos, depois: Instantaneos, acoes: ResultadoAcao[]): EfeitosTurno {
    let efeitos: EfeitosTurno = {
        atores: new Set<string>(),
        variacaoVida: new Map(),
        servosNovos: new Map(),
        variacaoServos: new Map()
    };
    for (let i = 0; i < acoes.length; i++) {
        efeitos.atores.add(acoes[i].ator);
    }
    depois.forEach((atual, id) => {
        let anterior = antes.get(id);
        if (anterior == undefined) {
            return;
        }
        let diferenca = atual.vida - anterior.vida;
        if (diferenca != 0) {
            efeitos.variacaoVida.set(id, diferenca);
        }
        if (atual.servos.length > anterior.servos.length) {
            efeitos.servosNovos.set(id, anterior.servos.length);
        }
        let porServo: number[] = [];
        let mudou = false;
        for (let i = 0; i < anterior.servos.length; i++) {
            let d = atual.servos[i] - anterior.servos[i];
            porServo.push(d);
            if (d != 0) {
                mudou = true;
            }
        }
        if (mudou) {
            efeitos.variacaoServos.set(id, porServo);
        }
    });
    return efeitos;
}