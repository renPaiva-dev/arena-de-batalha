import { Jogador } from "../modelos/Jogador.js";
import { ResultadoAcao } from "../modelos/ResultadoAcao.js";
import { ModoBatalha } from "./ModoBatalha.js";
import { BatalhaInvalidaError } from "../excecoes/ExcecoesDoJogo.js";

export class Duelo extends ModoBatalha {
    private _jogador1: Jogador;
    private _jogador2: Jogador;

    constructor(jogador1: Jogador, jogador2: Jogador, limiteTurnos?: number) {
        super("Duelo", limiteTurnos);
        this._jogador1 = jogador1;
        this._jogador2 = jogador2;
    }

    protected validar(): void {
        if (this._jogador1 === this._jogador2 || this._jogador1.id == this._jogador2.id) {
            throw new BatalhaInvalidaError("um personagem não pode duelar contra ele mesmo");
        }
        if (!this._jogador1.estaVivo() || !this._jogador2.estaVivo()) {
            throw new BatalhaInvalidaError("os dois personagens precisam estar vivos para duelar");
        }
    }

    protected jogarTurno(): ResultadoAcao[] {
        let acoes: ResultadoAcao[] = [];
        let acao1 = this.agir(this._jogador1, [this._jogador2]);
        if (acao1 != null) {
            acoes.push(acao1);
        }
        let acao2 = this.agir(this._jogador2, [this._jogador1]);
        if (acao2 != null) {
            acoes.push(acao2);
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
