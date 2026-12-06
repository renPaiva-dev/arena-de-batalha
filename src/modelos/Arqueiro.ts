import { Jogador } from "./Jogador.js";
import { ResultadoAcao } from "./ResultadoAcao.js";

export class Arqueiro extends Jogador {
    static readonly MULTIPLICADOR_CRITICO = 2;

    private _chanceCritico: number;
    private _sortear: () => number;
    private _ultimoFoiCritico: boolean = false;

    /**
     * @param chanceCritico probabilidade de crítico no ataque básico, de 0 a 1.
     * @param sortear gera um número entre 0 e 1. Os testes podem passar uma
     *                função fixa para controlar o crítico.
     */
    constructor(id: number, nome: string, vida: number, forcaAtaque: number,
                chanceCritico: number, sortear: () => number = Math.random) {
        super(id, nome, vida, forcaAtaque);
        if (chanceCritico < 0 || chanceCritico > 1) {
            throw new Error("A chance de crítico deve estar entre 0 e 1.");
        }
        this._chanceCritico = chanceCritico;
        this._sortear = sortear;
    }

    get chanceCritico() {
        return this._chanceCritico;
    }

    get custoHabilidade(): number {
        return 30;
    }

    descreverHabilidade(): string {
        return `Tiro Certeiro: acerto crítico garantido (dano x${Arqueiro.MULTIPLICADOR_CRITICO}). `
            + `O ataque básico tem ${Math.round(this._chanceCritico * 100)}% de chance de crítico.`;
    }

    public atacar(adversario: Jogador): ResultadoAcao {
        const resultado = super.atacar(adversario);
        if (this._ultimoFoiCritico) {
            resultado.mensagem += " Acerto crítico!";
        }
        return resultado;
    }

    protected calcularDano(alvo: Jogador): number {
        this._ultimoFoiCritico = this._sortear() < this._chanceCritico;
        return this.danoComCritico(alvo, this._ultimoFoiCritico);
    }

    protected executarHabilidade(alvos: Jogador[]): ResultadoAcao {
        const alvo = alvos[0];
        const dano = alvo.receberDano(this.danoComCritico(alvo, true));
        return this.criarResultado(alvo.nome, "habilidade", dano,
            `${this.nome} usou Tiro Certeiro e causou ${dano} de dano crítico em ${alvo.nome}.`);
    }

    private danoComCritico(alvo: Jogador, critico: boolean): number {
        const dano = super.calcularDano(alvo);
        return critico ? dano * Arqueiro.MULTIPLICADOR_CRITICO : dano;
    }
}
