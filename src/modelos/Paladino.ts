import { Jogador } from "./Jogador.js";
import { ResultadoAcao } from "./ResultadoAcao.js";

export class Paladino extends Jogador {
    static readonly REDUCAO_MAXIMA = 0.75;
    static readonly CURA_LUZ_SAGRADA = 0.25;

    private _reducaoDano: number;

    /** @param reducaoDano fração do dano recebido que o escudo bloqueia (0 a 0,75). */
    constructor(id: number, nome: string, vida: number, forcaAtaque: number, reducaoDano: number) {
        super(id, nome, vida, forcaAtaque);
        if (reducaoDano < 0 || reducaoDano > Paladino.REDUCAO_MAXIMA) {
            throw new Error(`A redução de dano deve estar entre 0 e ${Paladino.REDUCAO_MAXIMA}.`);
        }
        this._reducaoDano = reducaoDano;
    }

    get reducaoDano() {
        return this._reducaoDano;
    }

    get custoHabilidade(): number {
        return 30;
    }

    descreverHabilidade(): string {
        return `Luz Sagrada: recupera ${Paladino.CURA_LUZ_SAGRADA * 100}% da vida máxima e ataca. `
            + `O escudo bloqueia ${Math.round(this._reducaoDano * 100)}% de todo dano recebido.`;
    }

    protected ajustarDanoRecebido(valor: number): number {
        return super.ajustarDanoRecebido(valor) * (1 - this._reducaoDano);
    }

    protected executarHabilidade(alvos: Jogador[]): ResultadoAcao {
        const curado = this.recuperarVida(Math.round(this.vidaMaxima * Paladino.CURA_LUZ_SAGRADA));
        const ataque = this.atacar(alvos[0]);
        return this.criarResultado(ataque.alvo, "habilidade", ataque.valor,
            `${this.nome} usou Luz Sagrada, recuperou ${curado} de vida e causou ${ataque.valor} de dano em ${ataque.alvo}.`);
    }
}
