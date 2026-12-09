
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Jogo } from "../Jogo.js";
import { Jogador } from "../modelos/Jogador.js";
import { ResultadoAcao } from "../modelos/ResultadoAcao.js";
import { Duelo } from "../batalhas/Duelo.js";
import {
    JogadorDuplicadoError,
    JogadorNaoEncontradoError,
    JogadorDerrotadoError,
    BatalhaInvalidaError
} from "../excecoes/ExcecoesDoJogo.js";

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

describe("Arena de Batalha", () => {
    it("Jogo lança JogadorDuplicadoError ao incluir um id repetido", () => {
        let jogo = new Jogo();
        jogo.incluir(novoJogador(1, "Ana", 100, 10));
        assert.throws(() => jogo.incluir(novoJogador(1, "Bia", 100, 10)), JogadorDuplicadoError);
    });

    it("Jogo lança JogadorNaoEncontradoError ao excluir um id que não existe", () => {
        let jogo = new Jogo();
        assert.throws(() => jogo.excluir(99), JogadorNaoEncontradoError);
    });

    it("Jogo lança JogadorDerrotadoError ao recuperar energia de um derrotado", () => {
        let jogo = new Jogo();
        let ana = novoJogador(1, "Ana", 50, 10);
        jogo.incluir(ana);
        assert.equal(jogo.recuperarEnergia(1, 30), 30);
        ana.receberDano(50);
        assert.throws(() => jogo.recuperarEnergia(1, 30), JogadorDerrotadoError);
    });

    it("personagem que recebe dano maior que a vida fica com vida 0 e é derrotado", () => {
        let ana = novoJogador(1, "Ana", 50, 10);
        let danoCausado = ana.receberDano(80);
        assert.equal(danoCausado, 50);
        assert.equal(ana.vida, 0);
        assert.equal(ana.estaVivo(), false);
    });

    it("Duelo: vence quem derrota o adversário primeiro", () => {
        let forte = novoJogador(1, "Forte", 100, 30);
        let fraco = novoJogador(2, "Fraco", 50, 5);
        let resultado = new Duelo(forte, fraco).executar();
        assert.equal(resultado.vencedores.length, 1);
        assert.equal(resultado.vencedores[0], forte);
        assert.equal(resultado.turnos, 2);
    });

    it("Duelo: lança BatalhaInvalidaError se o personagem duela contra ele mesmo", () => {
        let ana = novoJogador(1, "Ana", 100, 10);
        assert.throws(() => new Duelo(ana, ana).executar(), BatalhaInvalidaError);
    });
});
