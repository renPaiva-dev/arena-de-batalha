import { Jogador } from "./Jogador.js";
import { ResultadoAcao } from "./ResultadoAcao.js";

export class Mago extends Jogador {
    constructor(id: number, nome: string, vida: number, forcaAtaque: number, energia: number) {
        super(id, nome, vida, forcaAtaque, energia);
    }

    custoHabilidade(): number {
        return 40;
    }

    descreverHabilidade(): string {
        return "Explosão Arcana: causa o dano de ataque a todos os inimigos vivos. "
            + "Cada ataque básico recupera 10 de energia.";
    }

    public atacar(adversario: Jogador): ResultadoAcao {
        let resultado = super.atacar(adversario);
        let recuperada = this.recuperarEnergia(10);
        if (recuperada > 0) {
            resultado.mensagem += ` ${this.nome} canalizou ${recuperada} de energia.`;
        }
        return resultado;
    }

    protected executarHabilidade(alvos: Jogador[]): ResultadoAcao {
        let danoTotal = 0;
        for (let i = 0; i < alvos.length; i++) {
            danoTotal += alvos[i].receberDano(this.calcularDano(alvos[i]));
        }
        return this.criarResultado("todos os inimigos", "habilidade", danoTotal,
            `${this.nome} usou Explosão Arcana e causou ${danoTotal} de dano no total.`);
    }
}
