
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Jogador } from "../modelos/Jogador.js";
import { ResultadoAcao } from "../modelos/ResultadoAcao.js";
import { Equipes } from "../batalhas/Equipes.js";
import { BatalhaInvalidaError } from "../excecoes/ExcecoesDoJogo.js";
import { tituloDoResultado } from "../ui/DetalhesDoModo.js";

class JogadorTeste extends Jogador {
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

function novoJogador(id: number, nome: string, vida: number, forca: number): JogadorTeste {
    return new JogadorTeste(id, nome, vida, forca, 0);
}

describe("Modo Equipes", () => {
    it("lança BatalhaInvalidaError com equipe vazia ou jogador repetido", () => {
        let a1 = novoJogador(1, "A1", 100, 10);
        let b1 = novoJogador(2, "B1", 100, 10);
        assert.throws(() => new Equipes([], [b1]).executar(), BatalhaInvalidaError);
        assert.throws(() => new Equipes([a1], [a1]).executar(), BatalhaInvalidaError);
    });

    it("todos atacam o adversário mais forte (sobrescrita de escolherAlvo)", () => {
        let heroi = novoJogador(1, "Heroi", 100, 10);
        let fraco = novoJogador(2, "Fraco", 100, 5);
        let forte = novoJogador(3, "Forte", 100, 20);
        let acoes = new Equipes([heroi], [fraco, forte]).executarTurno();
        assert.equal(acoes[0].ator, "Heroi");
        assert.equal(acoes[0].alvo, "Forte");
        assert.equal(acoes[0].valor, 10);
    });

    it("a iniciativa alterna: A age primeiro nos turnos ímpares e B nos pares", () => {
        let a1 = novoJogador(1, "A1", 1000, 10);
        let b1 = novoJogador(2, "B1", 1000, 10);
        let modo = new Equipes([a1], [b1]);
        let turno1 = modo.executarTurno();
        let turno2 = modo.executarTurno();
        assert.equal(turno1[0].ator, "A1");
        assert.equal(turno2[0].ator, "B1");
    });

    it("o apoio cura 10% da vida máxima do aliado mais ferido no fim do turno", () => {
        let a1 = novoJogador(1, "A1", 100, 10);
        let a2 = novoJogador(2, "A2", 100, 10);
        let b1 = novoJogador(3, "B1", 100, 30);
        let acoes = new Equipes([a1, a2], [b1]).executarTurno();

        assert.equal(acoes.length, 5);
        assert.equal(acoes[3].tipo, "apoio");
        assert.equal(acoes[3].alvo, "A1");
        assert.equal(acoes[3].valor, 10);
        assert.equal(a1.vida, 80);
    });

    it("vence a equipe que derrota todos os adversários", () => {
        let a1 = novoJogador(1, "A1", 100, 50);
        let b1 = novoJogador(2, "B1", 40, 1);
        let resultado = new Equipes([a1], [b1]).executar();
        assert.equal(resultado.vencedores.length, 1);
        assert.equal(resultado.vencedores[0], a1);
        assert.equal(resultado.turnos, 1);
    });

    it("o título do desfecho nomeia a equipe vencedora, mesmo com vários sobreviventes", () => {
        let a1 = novoJogador(1, "A1", 100, 30);
        let a2 = novoJogador(2, "A2", 100, 30);
        let b1 = novoJogador(3, "B1", 20, 5);
        let batalha = new Equipes([a1, a2], [b1]);
        let resultado = batalha.executar();
        assert.deepEqual(resultado.vencedores, [a1, a2]);
        assert.equal(tituloDoResultado(batalha, resultado.vencedores), "Vitória da Equipe A");
    });
});
