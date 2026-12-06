import { Jogador } from "./Jogador.js";
import { ResultadoAcao } from "./ResultadoAcao.js";

export class Guerreiro extends Jogador {
    static readonly AUMENTO_FURIA = 5;

    private _bonusAtaque: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number, bonusAtaque: number) {
        super(id, nome, vida, forcaAtaque);
        if (bonusAtaque < 0) {
            throw new Error("O bônus de ataque não pode ser negativo.");
        }
        this._bonusAtaque = bonusAtaque;
    }

    get bonusAtaque() {
        return this._bonusAtaque;
    }

    set bonusAtaque(bonusAtaque: number) {
        if (bonusAtaque >= 0) {
            this._bonusAtaque = bonusAtaque;
        }
    }

    get custoHabilidade(): number {
        return 30;
    }

    descreverHabilidade(): string {
        return `Golpe Furioso: aumenta o bônus de ataque em ${Guerreiro.AUMENTO_FURIA} e ataca em seguida.`;
    }

    protected calcularDano(alvo: Jogador): number {
        return super.calcularDano(alvo) + this._bonusAtaque;
    }

    protected executarHabilidade(alvos: Jogador[]): ResultadoAcao {
        this._bonusAtaque += Guerreiro.AUMENTO_FURIA;
        const ataque = this.atacar(alvos[0]);
        return this.criarResultado(ataque.alvo, "habilidade", ataque.valor,
            `${this.nome} usou Golpe Furioso (bônus agora ${this._bonusAtaque}) e causou ${ataque.valor} de dano em ${ataque.alvo}.`);
    }
}
