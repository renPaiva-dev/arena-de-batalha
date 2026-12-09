import { Jogador } from "./Jogador.js";
import { ResultadoAcao } from "./ResultadoAcao.js";
import { AtributoExtra } from "./Detalhes.js";
import { AtributoInvalidoError } from "../excecoes/ExcecoesDoJogo.js";

export class Arqueiro extends Jogador {
    private _chanceCritico: number;
    private _sortear: () => number;
    private _ultimoFoiCritico: boolean = false;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number,
                chanceCritico: number, sortear: () => number = Math.random) {
        super(id, nome, vida, forcaAtaque);
        if (chanceCritico < 0 || chanceCritico > 1) {
            throw new AtributoInvalidoError("A chance de crítico deve estar entre 0 e 1.");
        }
        this._chanceCritico = chanceCritico;
        this._sortear = sortear;
    }

    get chanceCritico() {
        return this._chanceCritico;
    }

    nomeClasse(): string {
        return "Arqueiro";
    }

    atributosExtras(): AtributoExtra[] {
        return [{ rotulo: "Chance de crítico", valor: `${Math.round(this._chanceCritico * 100)}%` }];
    }

    custoHabilidade(): number {
        return 25;
    }

    descreverHabilidade(): string {
        return "Tiro Certeiro: acerto crítico garantido (dano x2). "
            + `O ataque básico tem ${Math.round(this._chanceCritico * 100)}% de chance de crítico.`;
    }

    restaurar(): void {
        super.restaurar();
        this._ultimoFoiCritico = false;
    }

    public atacar(adversario: Jogador): ResultadoAcao {
        let resultado = super.atacar(adversario);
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
        let alvo = alvos[0];
        let dano = alvo.receberDano(this.danoComCritico(alvo, true));
        return this.criarResultado(alvo.nome, "habilidade", dano,
            `${this.nome} usou Tiro Certeiro e causou ${dano} de dano crítico em ${alvo.nome}.`);
    }

    private danoComCritico(alvo: Jogador, critico: boolean): number {
        let dano = super.calcularDano(alvo);
        if (critico) {
            dano = dano * 2;
        }
        return dano;
    }
}
