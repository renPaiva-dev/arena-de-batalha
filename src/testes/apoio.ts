import { Jogador } from "../modelos/Jogador.js";
import { ResultadoAcao } from "../modelos/ResultadoAcao.js";

// Personagem mínimo para os testes: começa sem energia, então só usa o
// ataque básico, a não ser que o teste dê energia a ele.
export class JogadorTeste extends Jogador {
    nomeClasse(): string {
        return "Teste";
    }

    custoHabilidade(): number {
        return 30;
    }

    descreverHabilidade(): string {
        return "Habilidade de teste.";
    }

    protected executarHabilidade(alvos: Jogador[]): ResultadoAcao {
        let dano = alvos[0].receberDano(this.forcaAtaque * 2);
        return this.criarResultado(alvos[0].nome, "habilidade", dano, "Habilidade de teste.");
    }
}

export function novoJogador(id: number, nome: string, vida: number, forca: number): JogadorTeste {
    return new JogadorTeste(id, nome, vida, forca, 0);
}
