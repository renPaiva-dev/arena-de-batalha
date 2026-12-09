import { Jogador } from "./Jogador.js";
import { ResultadoAcao } from "./ResultadoAcao.js";

export class Mago extends Jogador {
    constructor(id: number, nome: string, vida: number, forcaAtaque: number, energia: number) {
        super(id, nome, vida, forcaAtaque, energia);
    }

    nomeClasse(): string {
        return "Mago";
    }

    nomeEnergia(): string {
        return "Mana";
    }

    custoHabilidade(): number {
        return 30;
    }

    descreverHabilidade(): string {
        return "Explosão Arcana: causa o dano de ataque a todos os inimigos vivos, ou o dobro se houver só um. "
            + "Cada ataque básico recupera 15 de energia.";
    }

    public atacar(adversario: Jogador): ResultadoAcao {
        let resultado = super.atacar(adversario);
        let recuperada = this.recuperarEnergia(15);
        if (recuperada > 0) {
            resultado.mensagem += ` ${this.nome} canalizou ${recuperada} de energia.`;
        }
        return resultado;
    }

    protected executarHabilidade(alvos: Jogador[]): ResultadoAcao {
        let multiplicador = 1;
        if (alvos.length == 1) {
            multiplicador = 2;
        }
        let danoTotal = 0;
        for (let i = 0; i < alvos.length; i++) {
            danoTotal += alvos[i].receberDano(this.calcularDano(alvos[i]) * multiplicador);
        }
        return this.criarResultado("todos os inimigos", "habilidade", danoTotal,
            `${this.nome} usou Explosão Arcana e causou ${danoTotal} de dano no total.`);
    }
}
