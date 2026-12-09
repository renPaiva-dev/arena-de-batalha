import { Jogador } from "./Jogador.js";
import { ResultadoAcao } from "./ResultadoAcao.js";
import { AtributoExtra } from "./Detalhes.js";
import { AtributoInvalidoError } from "../excecoes/ExcecoesDoJogo.js";

export class Guerreiro extends Jogador {
    private _bonusAtaque: number;
    private _bonusInicial: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number, bonusAtaque: number) {
        super(id, nome, vida, forcaAtaque);
        if (bonusAtaque < 0) {
            throw new AtributoInvalidoError("O bônus de ataque não pode ser negativo.");
        }
        this._bonusAtaque = bonusAtaque;
        this._bonusInicial = bonusAtaque;
    }

    get bonusAtaque() {
        return this._bonusAtaque;
    }

    set bonusAtaque(bonusAtaque: number) {
        if (bonusAtaque >= 0) {
            this._bonusAtaque = bonusAtaque;
        }
    }

    nomeClasse(): string {
        return "Guerreiro";
    }

    atributosExtras(): AtributoExtra[] {
        return [{ rotulo: "Bônus de ataque", valor: String(this._bonusAtaque) }];
    }

    custoHabilidade(): number {
        return 30;
    }

    descreverHabilidade(): string {
        return "Golpe Furioso: aumenta o bônus de ataque em 3 e ataca em seguida.";
    }

    restaurar(): void {
        super.restaurar();
        this._bonusAtaque = this._bonusInicial;
    }

    protected calcularDano(alvo: Jogador): number {
        return super.calcularDano(alvo) + this._bonusAtaque;
    }

    protected executarHabilidade(alvos: Jogador[]): ResultadoAcao {
        this._bonusAtaque += 3;
        let ataque = this.atacar(alvos[0]);
        return this.criarResultado(ataque.alvo, "habilidade", ataque.valor,
            `${this.nome} usou Golpe Furioso (bônus agora ${this._bonusAtaque}) e causou ${ataque.valor} de dano em ${ataque.alvo}.`);
    }
}
