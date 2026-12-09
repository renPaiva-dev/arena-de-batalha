import { Jogador } from "../modelos/Jogador.js";
import { ResultadoAcao } from "../modelos/ResultadoAcao.js";
import { ModoBatalha } from "./ModoBatalha.js";
import { BatalhaInvalidaError } from "../excecoes/ExcecoesDoJogo.js";

export class Sobrevivencia extends ModoBatalha {
    private _heroi: Jogador;
    private _ondas: Jogador[];
    private _ondaAtual: number = 0;

    constructor(heroi: Jogador, ondas: Jogador[], limiteTurnos?: number) {
        super("Sobrevivência", limiteTurnos);
        this._heroi = heroi;
        this._ondas = ondas.slice();
    }

    get heroi() {
        return this._heroi;
    }

    get totalOndas() {
        return this._ondas.length;
    }

    get ondasVencidas() {
        return this._ondaAtual;
    }

    descreverEstado(): string {
        return `${super.descreverEstado()} Ondas vencidas: ${this._ondaAtual} de ${this._ondas.length}.`;
    }

    protected tituloResultado(vencedores: Jogador[]): string {
        if (vencedores.length > 0 && vencedores.indexOf(this._heroi) == -1) {
            return `${this._heroi.nome} caiu: vitória das ondas`;
        }
        return super.tituloResultado(vencedores);
    }

    protected validar(): void {
        if (this._ondas.length == 0) {
            throw new BatalhaInvalidaError("a sobrevivência precisa de pelo menos um adversário");
        }
        if (!this._heroi.estaVivo()) {
            throw new BatalhaInvalidaError("o herói precisa estar vivo");
        }
        for (let i = 0; i < this._ondas.length; i++) {
            if (this._ondas[i] == this._heroi) {
                throw new BatalhaInvalidaError(`${this._heroi.nome} não pode ser herói e adversário ao mesmo tempo`);
            }
            if (!this._ondas[i].estaVivo()) {
                throw new BatalhaInvalidaError("todos os adversários precisam estar vivos");
            }
            if (this._ondas.indexOf(this._ondas[i]) != i) {
                throw new BatalhaInvalidaError("um adversário não pode aparecer em mais de uma onda");
            }
        }
    }

    protected jogarTurno(): ResultadoAcao[] {
        let adversario = this._ondas[this._ondaAtual];
        let acoes: ResultadoAcao[] = [];

        let acaoHeroi = this.agir(this._heroi, [adversario]);
        if (acaoHeroi != null) {
            acoes.push(acaoHeroi);
        }

        if (!adversario.estaVivo()) {
            this._ondaAtual++;
            if (this._ondaAtual < this._ondas.length) {
                acoes.push(this.descansar());
            }
        } else {
            let acaoAdversario = this.agir(adversario, [this._heroi]);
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

    private descansar(): ResultadoAcao {
        let vida = this._heroi.recuperarVida(Math.round(this._heroi.vidaMaxima * 0.2));
        let energia = this._heroi.recuperarEnergia(30);
        return {
            idAtor: this._heroi.id,
            ator: this._heroi.nome,
            alvo: this._heroi.nome,
            tipo: "descanso",
            valor: vida,
            mensagem: `${this._heroi.nome} venceu a onda ${this._ondaAtual} e descansou: `
                + `recuperou ${vida} de vida e ${energia} de energia.`
        };
    }
}
