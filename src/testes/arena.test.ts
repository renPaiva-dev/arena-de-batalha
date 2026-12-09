
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Jogo } from "../Jogo.js";
import { novoJogador } from "./apoio.js";
import { Duelo } from "../batalhas/Duelo.js";
import {
    JogadorDuplicadoError,
    JogadorNaoEncontradoError,
    JogadorDerrotadoError,
    EnergiaInsuficienteError,
    BatalhaInvalidaError,
    AtributoInvalidoError,
    AlvoInvalidoError,
    HabilidadeSemEfeitoError
} from "../excecoes/ExcecoesDoJogo.js";
import { JogoError } from "../excecoes/JogoError.js";
import { Mago } from "../modelos/Mago.js";
import { Cronomante } from "../modelos/Cronomante.js";
import { Equipes } from "../batalhas/Equipes.js";
import { Coroa } from "../batalhas/Coroa.js";

describe("Arena de Batalha", () => {
    it("Jogo lança JogadorDuplicadoError ao incluir um id repetido", () => {
        let jogo = new Jogo();
        jogo.incluir(novoJogador(1, "Ana", 100, 10));
        assert.throws(() => jogo.incluir(novoJogador(1, "Bia", 100, 10)), {
            name: "JogadorDuplicadoError",
            message: "Já existe um jogador com o id 1 (Ana)."
        });
        assert.equal(jogo.listarJogadores().length, 1);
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

    it("personagem derrotado que tenta atacar ou usar a habilidade lança JogadorDerrotadoError", () => {
        let ana = novoJogador(1, "Ana", 50, 10);
        let bia = novoJogador(2, "Bia", 50, 10);
        ana.receberDano(50);
        assert.throws(() => ana.atacar(bia), { name: "JogadorDerrotadoError", message: "Ana foi derrotado e não pode agir." });
        assert.throws(() => ana.usarHabilidade([bia]), JogadorDerrotadoError);
    });

    it("atacar um alvo já derrotado lança JogadorDerrotadoError", () => {
        let ana = novoJogador(1, "Ana", 50, 10);
        let bia = novoJogador(2, "Bia", 50, 10);
        bia.receberDano(50);
        assert.throws(() => ana.atacar(bia), {
            name: "JogadorDerrotadoError",
            message: "Bia foi derrotado e não pode ser atacado."
        });
    });

    it("as listas devolvidas pelos getters são cópias e não alteram o estado interno", () => {
        let jogo = new Jogo();
        let ana = novoJogador(1, "Ana", 100, 50);
        let bia = novoJogador(2, "Bia", 40, 1);
        let caio = novoJogador(3, "Caio", 100, 1);
        jogo.incluir(ana);
        jogo.listarJogadores().push(bia);
        assert.equal(jogo.listarJogadores().length, 1);

        let equipeA = [ana];
        let equipes = new Equipes(equipeA, [bia]);
        equipeA.push(caio);
        equipes.equipeA.push(caio);
        assert.deepEqual(equipes.equipeA, [ana]);

        let coroa = new Coroa([ana, bia, caio]);
        coroa.participantes.pop();
        assert.equal(coroa.participantes.length, 3);

        let duelo = new Duelo(ana, bia);
        duelo.executar();
        duelo.registro.length = 0;
        assert.equal(duelo.registro.length, 1);

        let chronos = new Cronomante(4, "Chronos", 100, 10);
        chronos.receberDano(20);
        chronos.historicoVida.push(999);
        assert.deepEqual(chronos.historicoVida, [100]);
    });

    it("habilidade sem energia suficiente lança EnergiaInsuficienteError e não gasta energia", () => {
        let merlin = new Mago(1, "Merlin", 100, 15, 20);
        let alvo = novoJogador(2, "Alvo", 100, 1);
        assert.equal(merlin.podeUsarHabilidade(), false);
        assert.throws(() => merlin.usarHabilidade([alvo]), {
            name: "EnergiaInsuficienteError",
            message: "Merlin não tem energia suficiente (precisa de 30, tem 20)."
        });
        assert.equal(merlin.energia, 20);
        assert.equal(alvo.vida, 100);
    });

    it("todas as exceções do jogo herdam de JogoError e de Error", () => {
        let erros = [
            new JogadorDuplicadoError("Ana", 1),
            new JogadorNaoEncontradoError(1),
            new JogadorDerrotadoError("Ana"),
            new EnergiaInsuficienteError("Ana", 30, 10),
            new BatalhaInvalidaError("teste"),
            new AtributoInvalidoError("teste"),
            new AlvoInvalidoError("Ana"),
            new HabilidadeSemEfeitoError("Ana")
        ];
        for (let i = 0; i < erros.length; i++) {
            assert.ok(erros[i] instanceof JogoError);
            assert.ok(erros[i] instanceof Error);
        }
    });

    it("Jogo lança JogadorNaoEncontradoError ao recuperar energia de um id que não existe", () => {
        assert.throws(() => new Jogo().recuperarEnergia(42, 30), JogadorNaoEncontradoError);
    });

    it("Jogo lista e conta só os vivos, e o mais forte ignora os derrotados", () => {
        let jogo = new Jogo();
        let ana = novoJogador(1, "Ana", 100, 50);
        let bia = novoJogador(2, "Bia", 100, 20);
        let caio = novoJogador(3, "Caio", 100, 10);
        jogo.incluir(ana);
        jogo.incluir(bia);
        jogo.incluir(caio);
        assert.equal(jogo.consultarMaisForte(), ana);

        ana.receberDano(100);
        assert.equal(jogo.contarJogadoresVivos(), 2);
        assert.deepEqual(jogo.listarJogadoresVivos(), [bia, caio]);
        assert.equal(jogo.consultarMaisForte(), bia);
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

    it("com dois combatentes de mesmo nome, cada ação identifica quem agiu pelo id", () => {
        let jogo = new Jogo();
        let ana1 = novoJogador(1, "Ana", 100, 10);
        let ana2 = novoJogador(2, "Ana", 100, 10);
        jogo.incluir(ana1);
        jogo.incluir(ana2);

        let acoes = new Duelo(ana1, ana2).executarTurno();
        assert.deepEqual(acoes.map(a => a.ator), ["Ana", "Ana"]);
        assert.deepEqual(acoes.map(a => a.idAtor), [1, 2]);
        assert.equal(jogo.consultar(acoes[1].idAtor), ana2);
    });

    it("Duelo: lança BatalhaInvalidaError se o personagem duela contra ele mesmo", () => {
        let ana = novoJogador(1, "Ana", 100, 10);
        assert.throws(() => new Duelo(ana, ana).executar(), BatalhaInvalidaError);
    });
});
