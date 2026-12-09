import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { novoJogador } from "./apoio.js";
import { Duelo } from "../batalhas/Duelo.js";
import { Sobrevivencia } from "../batalhas/Sobrevivencia.js";
import { Coroa } from "../batalhas/Coroa.js";
import { BatalhaInvalidaError } from "../excecoes/ExcecoesDoJogo.js";
import { tituloDoResultado } from "../ui/DetalhesDoModo.js";

describe("Modo Sobrevivência", () => {
    it("lança BatalhaInvalidaError sem adversários ou com o herói entre as ondas", () => {
        let heroi = novoJogador(1, "Herói", 100, 10);
        assert.throws(() => new Sobrevivencia(heroi, []).executar(), BatalhaInvalidaError);
        assert.throws(() => new Sobrevivencia(heroi, [heroi]).executar(), BatalhaInvalidaError);
    });

    it("ao vencer uma onda, o herói descansa e recupera 20% da vida máxima", () => {
        let heroi = novoJogador(1, "Herói", 100, 20);
        let onda1 = novoJogador(2, "Goblin", 20, 1);
        let onda2 = novoJogador(3, "Orc", 100, 1);
        heroi.receberDano(50);

        let modo = new Sobrevivencia(heroi, [onda1, onda2]);
        let acoes = modo.executarTurno();

        assert.equal(acoes.length, 2);
        assert.equal(acoes[1].tipo, "descanso");
        assert.equal(acoes[1].valor, 20);
        assert.equal(heroi.vida, 70);
        assert.equal(modo.ondasVencidas, 1);
    });

    it("o herói vence ao derrotar todas as ondas", () => {
        let heroi = novoJogador(1, "Herói", 100, 50);
        let resultado = new Sobrevivencia(heroi, [novoJogador(2, "A", 40, 1), novoJogador(3, "B", 40, 1)]).executar();
        assert.deepEqual(resultado.vencedores, [heroi]);
        assert.equal(resultado.turnos, 2);
    });

    it("se o herói cai, vencem as ondas e o título diz isso", () => {
        let heroi = novoJogador(1, "Herói", 30, 1);
        let chefe = novoJogador(2, "Chefe", 100, 40);
        let modo = new Sobrevivencia(heroi, [chefe]);

        let resultado = modo.executar();
        assert.deepEqual(resultado.vencedores, [chefe]);
        assert.equal(tituloDoResultado(modo, resultado.vencedores), "Herói caiu: vitória das ondas");
    });
});

describe("Modo A Coroa", () => {
    it("lança BatalhaInvalidaError com menos de 3 participantes", () => {
        let a = novoJogador(1, "A", 100, 10);
        let b = novoJogador(2, "B", 100, 10);
        assert.throws(() => new Coroa([a, b]).executar(), BatalhaInvalidaError);
    });

    it("quem derrota o primeiro adversário pega a coroa, se cura em 40% e vira o alvo de todos", () => {
        let rei = novoJogador(1, "Rei", 100, 30);
        let fraco = novoJogador(2, "Fraco", 20, 1);
        let rival = novoJogador(3, "Rival", 100, 1);
        rei.receberDano(50);

        let modo = new Coroa([rei, fraco, rival]);
        let acoes = modo.executarTurno();

        assert.equal(modo.portador, rei);
        assert.equal(acoes[1].tipo, "coroa");
        assert.equal(acoes[1].valor, 40);
        assert.equal(acoes[2].ator, "Rival");
        assert.equal(acoes[2].alvo, "Rei");
        assert.equal(rei.vida, 89);
    });

    it("o portador causa 50% de dano extra em cada golpe", () => {
        let rei = novoJogador(1, "Rei", 100, 30);
        let rival = novoJogador(3, "Rival", 100, 1);
        let modo = new Coroa([rei, novoJogador(2, "Fraco", 20, 1), rival]);
        modo.executarTurno();

        let acoes = modo.executarTurno();
        assert.equal(acoes[1].tipo, "coroa");
        assert.equal(acoes[1].valor, 15);
        assert.equal(rival.vida, 55);
    });

    it("no limite de turnos, vence quem está com a coroa", () => {
        let rei = novoJogador(1, "Rei", 100, 30);
        let modo = new Coroa([rei, novoJogador(2, "Fraco", 20, 1), novoJogador(3, "Rival", 100, 1)], 2);

        let resultado = modo.executar();
        assert.equal(resultado.turnos, 2);
        assert.deepEqual(resultado.vencedores, [rei]);
    });
});

describe("Regras gerais das batalhas", () => {
    it("lança BatalhaInvalidaError com limite de turnos zero", () => {
        let a = novoJogador(1, "A", 100, 10);
        let b = novoJogador(2, "B", 100, 10);
        assert.throws(() => new Duelo(a, b, 0), BatalhaInvalidaError);
    });

    it("lança BatalhaInvalidaError ao jogar um turno depois do fim da batalha", () => {
        let modo = new Duelo(novoJogador(1, "Forte", 100, 50), novoJogador(2, "Fraco", 40, 1));
        modo.executar();
        assert.throws(() => modo.executarTurno(), BatalhaInvalidaError);
    });

    it("sem vencedor, a batalha para no limite de turnos", () => {
        let a = novoJogador(1, "A", 1000, 1);
        let b = novoJogador(2, "B", 1000, 1);
        let resultado = new Duelo(a, b, 5).executar();
        assert.equal(resultado.turnos, 5);
        assert.equal(resultado.vencedores.length, 0);
    });
});
