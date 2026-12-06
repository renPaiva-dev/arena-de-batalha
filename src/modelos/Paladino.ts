import { Jogador } from "./Jogador.js";
import { ResultadoAcao } from "./ResultadoAcao.js";

/**
 * Tanque que fortalece a própria fé ao proteger-se.
 * Todo dano bloqueado pelo escudo vira fé; a fé reforça o escudo e
 * é consumida pela Luz Sagrada para uma cura maior.
 */
export class Paladino extends Jogador {
    static readonly REDUCAO_MAXIMA = 0.75;
    static readonly FE_MAXIMA = 100;
    /** Redução extra quando a fé está cheia. */
    static readonly BONUS_FE_MAXIMO = 0.25;
    /** Teto da redução somando escudo e fé, para o Paladino nunca ficar imune. */
    static readonly REDUCAO_TOTAL_MAXIMA = 0.8;
    static readonly CURA_LUZ_SAGRADA = 0.25;

    private _reducaoDano: number;
    private _fe: number = 0;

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

    get fe() {
        return this._fe;
    }

    /** Redução efetiva agora: escudo + bônus proporcional à fé, limitada ao teto. */
    get reducaoAtual(): number {
        const bonusFe = (this._fe / Paladino.FE_MAXIMA) * Paladino.BONUS_FE_MAXIMO;
        return Math.min(this._reducaoDano + bonusFe, Paladino.REDUCAO_TOTAL_MAXIMA);
    }

    get custoHabilidade(): number {
        return 30;
    }

    descreverHabilidade(): string {
        return `Luz Sagrada: consome toda a fé, recupera ${Paladino.CURA_LUZ_SAGRADA * 100}% da vida máxima `
            + "mais metade da fé gasta e ataca. Fé: cada dano bloqueado vira fé, e a fé reforça o escudo "
            + `(até +${Paladino.BONUS_FE_MAXIMO * 100}% de redução).`;
    }

    protected ajustarDanoRecebido(valor: number): number {
        const danoBase = super.ajustarDanoRecebido(valor);
        const danoFinal = danoBase * (1 - this.reducaoAtual);
        this.ganharFe(danoBase - danoFinal);
        return danoFinal;
    }

    protected executarHabilidade(alvos: Jogador[]): ResultadoAcao {
        const feGasta = this._fe;
        this._fe = 0;
        const cura = Math.round(this.vidaMaxima * Paladino.CURA_LUZ_SAGRADA + feGasta / 2);
        const curado = this.recuperarVida(cura);
        const ataque = this.atacar(alvos[0]);
        return this.criarResultado(ataque.alvo, "habilidade", ataque.valor,
            `${this.nome} usou Luz Sagrada com ${feGasta} de fé, recuperou ${curado} de vida `
            + `e causou ${ataque.valor} de dano em ${ataque.alvo}.`);
    }

    private ganharFe(valor: number): void {
        this._fe = Math.min(this._fe + Math.round(valor), Paladino.FE_MAXIMA);
    }
}
