import { Jogador } from "./Jogador.js";
import { ResultadoAcao } from "./ResultadoAcao.js";

export class Mago extends Jogador {
    static readonly ENERGIA_POR_ATAQUE = 10;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number, energia: number) {
        super(id, nome, vida, forcaAtaque, energia);
    }

    get custoHabilidade(): number {
        return 40;
    }

    descreverHabilidade(): string {
        return "Explosão Arcana: causa o dano de ataque a todos os inimigos vivos. "
            + `Cada ataque básico recupera ${Mago.ENERGIA_POR_ATAQUE} de energia.`;
    }

    /** Canalização: o ataque básico do Mago recupera energia. */
    public atacar(adversario: Jogador): ResultadoAcao {
        const resultado = super.atacar(adversario);
        const recuperada = this.recuperarEnergia(Mago.ENERGIA_POR_ATAQUE);
        if (recuperada > 0) {
            resultado.mensagem += ` ${this.nome} canalizou ${recuperada} de energia.`;
        }
        return resultado;
    }

    protected executarHabilidade(alvos: Jogador[]): ResultadoAcao {
        let danoTotal = 0;
        for (const alvo of alvos) {
            danoTotal += alvo.receberDano(this.calcularDano(alvo));
        }
        return this.criarResultado(alvos.map(alvo => alvo.nome).join(", "), "habilidade", danoTotal,
            `${this.nome} usou Explosão Arcana e causou ${danoTotal} de dano no total.`);
    }
}
