import { Jogador } from "../modelos/Jogador.js";
import { ResultadoAcao } from "../modelos/ResultadoAcao.js";
import { ModoBatalha } from "./ModoBatalha.js";

/**
 * Um herói enfrenta adversários um de cada vez (ondas).
 * Ao derrotar uma onda, ele descansa e recupera parte da vida e da energia
 * antes da próxima. Vence se derrotar todas as ondas.
 */
export class Sobrevivencia extends ModoBatalha {
    static readonly CURA_DESCANSO = 0.2;
    static readonly ENERGIA_DESCANSO = 30;

    private _heroi: Jogador;
    private _ondas: Jogador[];
    private _ondaAtual: number = 0;

    constructor(heroi: Jogador, ondas: Jogador[], limiteTurnos?: number) {
        super("Sobrevivência", limiteTurnos);
        this._heroi = heroi;
        this._ondas = [...ondas];
    }

    get heroi() {
        return this._heroi;
    }

    get totalOndas() {
        return this._ondas.length;
    }

    /** Quantas ondas o herói já derrotou. */
    get ondasVencidas() {
        return this._ondaAtual;
    }

    protected validar(): void {
        // TODO(Samuel): trocar por BatalhaInvalidaError
        if (this._ondas.length == 0) {
            throw new Error("A sobrevivência precisa de pelo menos um adversário.");
        }
        if (this._ondas.includes(this._heroi)) {
            throw new Error(`${this._heroi.nome} não pode ser herói e adversário ao mesmo tempo.`);
        }
        if (new Set(this._ondas).size != this._ondas.length) {
            throw new Error("Um adversário não pode aparecer em mais de uma onda.");
        }
        if (!this._heroi.estaVivo() || this._ondas.some(adversario => !adversario.estaVivo())) {
            throw new Error("Todos os participantes precisam estar vivos.");
        }
    }

    protected jogarTurno(): ResultadoAcao[] {
        const adversario = this._ondas[this._ondaAtual];
        const acoes: ResultadoAcao[] = [];

        const acaoHeroi = this.agir(this._heroi, [adversario]);
        if (acaoHeroi != null) {
            acoes.push(acaoHeroi);
        }

        if (!adversario.estaVivo()) {
            this._ondaAtual++;
            if (this._ondaAtual < this._ondas.length) {
                acoes.push(this.descansar());
            }
        } else {
            const acaoAdversario = this.agir(adversario, [this._heroi]);
            if (acaoAdversario != null) {
                acoes.push(acaoAdversario);
            }
        }
        return acoes;
    }

    protected definirVencedores(): Jogador[] {
        if (!this._heroi.estaVivo()) {
            return this.vivos(this._ondas);
        }
        if (this._ondaAtual >= this._ondas.length) {
            return [this._heroi];
        }
        return [];
    }

    /** Regra própria do modo: pausa entre as ondas. */
    private descansar(): ResultadoAcao {
        const vida = this._heroi.recuperarVida(Math.round(this._heroi.vidaMaxima * Sobrevivencia.CURA_DESCANSO));
        const energia = this._heroi.recuperarEnergia(Sobrevivencia.ENERGIA_DESCANSO);
        return {
            ator: this._heroi.nome,
            alvo: this._heroi.nome,
            tipo: "descanso",
            valor: vida,
            mensagem: `${this._heroi.nome} venceu a onda ${this._ondaAtual} e descansou: `
                + `recuperou ${vida} de vida e ${energia} de energia.`,
        };
    }
}
