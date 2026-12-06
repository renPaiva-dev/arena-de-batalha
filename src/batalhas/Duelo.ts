import { Jogador } from "../modelos/Jogador.js";
import { ResultadoAcao } from "../modelos/ResultadoAcao.js";
import { ModoBatalha } from "./ModoBatalha.js";

/** Dois personagens se enfrentam; em cada turno os dois agem, o primeiro começa. */
export class Duelo extends ModoBatalha {
    private _jogador1: Jogador;
    private _jogador2: Jogador;

    constructor(jogador1: Jogador, jogador2: Jogador, limiteTurnos?: number) {
        super("Duelo", limiteTurnos);
        this._jogador1 = jogador1;
        this._jogador2 = jogador2;
    }

    protected validar(): void {
        // TODO(Samuel): trocar por BatalhaInvalidaError
        if (this._jogador1 === this._jogador2 || this._jogador1.id == this._jogador2.id) {
            throw new Error("Um personagem não pode duelar contra ele mesmo.");
        }
        if (!this._jogador1.estaVivo() || !this._jogador2.estaVivo()) {
            throw new Error("Os dois personagens precisam estar vivos para duelar.");
        }
    }

    protected jogarTurno(): ResultadoAcao[] {
        const acoes: ResultadoAcao[] = [];
        for (const [ator, adversario] of [[this._jogador1, this._jogador2], [this._jogador2, this._jogador1]]) {
            const acao = this.agir(ator, [adversario]);
            if (acao != null) {
                acoes.push(acao);
            }
        }
        return acoes;
    }

    protected definirVencedores(): Jogador[] {
        if (!this._jogador2.estaVivo()) {
            return [this._jogador1];
        }
        if (!this._jogador1.estaVivo()) {
            return [this._jogador2];
        }
        return [];
    }
}
