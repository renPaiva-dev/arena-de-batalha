import { Jogador } from "./Jogador.js";
import { ResultadoAcao } from "./ResultadoAcao.js";
import { AtributoExtra, MedidorExtra } from "./Detalhes.js";
import { AtributoInvalidoError } from "../excecoes/ExcecoesDoJogo.js";

export class Paladino extends Jogador {
    private _reducaoDano: number;
    private _fe: number = 0;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number, reducaoDano: number) {
        super(id, nome, vida, forcaAtaque);
        if (reducaoDano < 0 || reducaoDano > 0.5) {
            throw new AtributoInvalidoError("A redução de dano deve estar entre 0 e 0.5.");
        }
        this._reducaoDano = reducaoDano;
    }

    get reducaoDano() {
        return this._reducaoDano;
    }

    get fe() {
        return this._fe;
    }

    get reducaoAtual(): number {
        let reducao = this._reducaoDano + (this._fe / 100) * 0.1;
        if (reducao > 0.6) {
            reducao = 0.6;
        }
        return reducao;
    }

    nomeClasse(): string {
        return "Paladino";
    }

    atributosExtras(): AtributoExtra[] {
        return [{ rotulo: "Redução de dano atual", valor: `${Math.round(this.reducaoAtual * 100)}%` }];
    }

    medidoresExtras(): MedidorExtra[] {
        return [{ chave: "fe", rotulo: "Fé", atual: this._fe, maximo: 100 }];
    }

    custoHabilidade(): number {
        return 40;
    }

    descreverHabilidade(): string {
        return "Luz Sagrada: consome toda a fé, recupera 10% da vida máxima mais 20% da fé gasta e ataca. "
            + "Um quarto do dano bloqueado vira fé, e a fé reforça o escudo (até +10% de redução).";
    }

    restaurar(): void {
        super.restaurar();
        this._fe = 0;
    }

    protected ajustarDanoRecebido(valor: number): number {
        let danoBase = super.ajustarDanoRecebido(valor);
        let danoFinal = danoBase * (1 - this.reducaoAtual);
        this.ganharFe((danoBase - danoFinal) / 4);
        return danoFinal;
    }

    protected executarHabilidade(alvos: Jogador[]): ResultadoAcao {
        let feGasta = this._fe;
        this._fe = 0;
        let curado = this.recuperarVida(Math.round(this.vidaMaxima * 0.1 + feGasta * 0.2));
        let ataque = this.atacar(alvos[0]);
        return this.criarResultado(ataque.alvo, "habilidade", ataque.valor,
            `${this.nome} usou Luz Sagrada com ${feGasta} de fé, recuperou ${curado} de vida `
            + `e causou ${ataque.valor} de dano em ${ataque.alvo}.`);
    }

    private ganharFe(valor: number): void {
        this._fe += Math.round(valor);
        if (this._fe > 100) {
            this._fe = 100;
        }
    }
}
