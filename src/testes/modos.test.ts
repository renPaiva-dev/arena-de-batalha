import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { novoJogador } from "./apoio.js";
import { Duelo } from "../batalhas/Duelo.js";
import { Sobrevivencia } from "../batalhas/Sobrevivencia.js";
import { Coroa } from "../batalhas/Coroa.js";
import { BatalhaInvalidaError } from "../excecoes/ExcecoesDoJogo.js";
import { Mago } from "../modelos/Mago.js";
import { Necromante } from "../modelos/Necromante.js";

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
        assert.equal(resultado.titulo, "Herói caiu: vitória das ondas");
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

    it("o bônus da coroa vem só do dano no alvo, não do total da Explosão Arcana", () => {
        let merlin = new Mago(1, "Merlin", 100, 20, 100);
        let x = novoJogador(3, "X", 300, 1);
        let y = novoJogador(4, "Y", 300, 1);
        let modo = new Coroa([merlin, novoJogador(2, "Fraco", 10, 1), x, y]);
        modo.executarTurno();
        assert.equal(modo.portador, merlin);

        let acoes = modo.executarTurno();
        assert.equal(acoes[0].valor, 40);
        assert.equal(acoes[1].tipo, "coroa");
        assert.equal(acoes[1].valor, 10);
        assert.equal(x.vida, 250);
        assert.equal(y.vida, 260);
    });

    it("a cura do portador (dreno do Necromante) não vira dano bônus da coroa", () => {
        let kel = new Necromante(1, "Kel", 100, 10);
        let a = novoJogador(3, "A", 300, 1);
        let modo = new Coroa([kel, novoJogador(2, "Fraco", 5, 1), a, novoJogador(4, "B", 300, 1)]);
        modo.executarTurno();
        assert.equal(modo.portador, kel);
        kel.receberDano(40);

        let acoes = modo.executarTurno();
        assert.match(acoes[0].mensagem, /drenou/);
        assert.equal(acoes.filter(acao => acao.tipo == "coroa").length, 0);
        assert.equal(a.vida, 300);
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
