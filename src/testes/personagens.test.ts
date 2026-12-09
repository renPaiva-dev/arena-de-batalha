import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { novoJogador } from "./apoio.js";
import { Guerreiro } from "../modelos/Guerreiro.js";
import { Mago } from "../modelos/Mago.js";
import { Arqueiro } from "../modelos/Arqueiro.js";
import { Paladino } from "../modelos/Paladino.js";
import { Necromante } from "../modelos/Necromante.js";
import { Cronomante } from "../modelos/Cronomante.js";
import { AtributoInvalidoError, AlvoInvalidoError, HabilidadeSemEfeitoError } from "../excecoes/ExcecoesDoJogo.js";

describe("Personagens", () => {
    it("Guerreiro: o bônus soma ao ataque e o Golpe Furioso aumenta o bônus em 3", () => {
        let thor = new Guerreiro(1, "Thor", 100, 20, 5);
        let alvo = novoJogador(2, "Alvo", 200, 1);

        assert.equal(thor.atacar(alvo).valor, 25);

        let golpe = thor.usarHabilidade([alvo]);
        assert.equal(golpe.tipo, "habilidade");
        assert.equal(golpe.valor, 28);
        assert.equal(thor.bonusAtaque, 8);
        assert.equal(thor.energia, 70);
    });

    it("Mago: o ataque básico recupera 15 de energia", () => {
        let merlin = new Mago(1, "Merlin", 100, 15, 20);
        let alvo = novoJogador(2, "Alvo", 100, 1);

        let ataque = merlin.atacar(alvo);
        assert.equal(ataque.valor, 15);
        assert.equal(merlin.energia, 35);
    });

    it("Mago: a Explosão Arcana dobra o dano contra um alvo só e atinge todos quando há vários", () => {
        let alvo = novoJogador(2, "Alvo", 100, 1);
        let sozinho = new Mago(1, "Merlin", 100, 15, 100).usarHabilidade([alvo]);
        assert.equal(sozinho.valor, 30);

        let a = novoJogador(3, "A", 100, 1);
        let b = novoJogador(4, "B", 100, 1);
        let emGrupo = new Mago(5, "Morgana", 100, 15, 100).usarHabilidade([a, b]);
        assert.equal(emGrupo.valor, 30);
        assert.equal(a.vida, 85);
        assert.equal(b.vida, 85);
    });

    it("Arqueiro: causa dano dobrado quando o sorteio dá crítico", () => {
        let alvo = novoJogador(3, "Alvo", 100, 1);
        let comSorte = new Arqueiro(1, "Legolas", 100, 10, 0.3, () => 0);
        let semSorte = new Arqueiro(2, "Robin", 100, 10, 0.3, () => 0.99);

        let critico = comSorte.atacar(alvo);
        assert.equal(critico.valor, 20);
        assert.ok(critico.mensagem.includes("Acerto crítico!"));

        let normal = semSorte.atacar(alvo);
        assert.equal(normal.valor, 10);
        assert.ok(!normal.mensagem.includes("crítico"));
    });

    it("Arqueiro: o Tiro Certeiro é sempre crítico, mesmo sem sorte", () => {
        let alvo = novoJogador(2, "Alvo", 100, 1);
        let robin = new Arqueiro(1, "Robin", 100, 10, 0.3, () => 0.99);
        assert.equal(robin.usarHabilidade([alvo]).valor, 20);
    });

    it("Paladino: reduz o dano recebido e transforma parte do dano bloqueado em fé", () => {
        let uther = new Paladino(1, "Uther", 100, 10, 0.3);

        let dano = uther.receberDano(100);
        assert.equal(dano, 70);
        assert.equal(uther.vida, 30);
        assert.equal(uther.fe, 8);
        assert.ok(uther.reducaoAtual > 0.3);
    });

    it("Paladino: a Luz Sagrada gasta a fé, cura e ataca", () => {
        let uther = new Paladino(1, "Uther", 100, 10, 0.3);
        let alvo = novoJogador(2, "Alvo", 100, 1);
        uther.receberDano(100);

        let luz = uther.usarHabilidade([alvo]);
        assert.equal(uther.fe, 0);
        assert.equal(uther.vida, 42);
        assert.equal(luz.valor, 10);
        assert.equal(alvo.vida, 90);
    });

    it("Necromante: o servo invocado soma 5 ao dano e absorve metade do dano recebido", () => {
        let kel = new Necromante(1, "Kel", 100, 10);
        let alvo = novoJogador(2, "Alvo", 100, 1);

        let invocacao = kel.usarHabilidade([alvo]);
        assert.equal(invocacao.valor, 15);
        assert.equal(kel.servos.length, 1);

        let dano = kel.receberDano(20);
        assert.equal(dano, 10);
        assert.equal(kel.vida, 90);
        assert.equal(kel.servos[0].vida, 20);
    });

    it("Necromante: ferido e com servo, drena 15 de vida do servo para se curar", () => {
        let kel = new Necromante(1, "Kel", 100, 10);
        let alvo = novoJogador(2, "Alvo", 100, 1);
        kel.usarHabilidade([alvo]);
        kel.receberDano(20);

        let dreno = kel.usarHabilidade([alvo]);
        assert.equal(dreno.alvo, "Kel");
        assert.equal(dreno.valor, 10);
        assert.equal(kel.vida, 100);
        assert.equal(kel.servos[0].vida, 5);
    });

    it("Necromante: com 2 servos e a vida cheia, não usa a habilidade à toa", () => {
        let kel = new Necromante(1, "Kel", 100, 10);
        let alvo = novoJogador(2, "Alvo", 300, 1);
        kel.usarHabilidade([alvo]);
        kel.usarHabilidade([alvo]);

        assert.equal(kel.energia, 40);
        assert.equal(kel.podeUsarHabilidade(), false);
        assert.throws(() => kel.usarHabilidade([alvo]), HabilidadeSemEfeitoError);
        assert.equal(kel.energia, 40);
        assert.equal(kel.servos[0].vida, 30);

        kel.receberDano(10);
        assert.equal(kel.podeUsarHabilidade(), true);
    });

    it("Necromante: a lista de servos é uma cópia e não altera os servos reais", () => {
        let kel = new Necromante(1, "Kel", 100, 10);
        kel.usarHabilidade([novoJogador(2, "Alvo", 100, 1)]);

        kel.servos[0].vida = 0;
        assert.equal(kel.servos[0].vida, 30);
    });

    it("restaurar devolve vida e energia iniciais e zera o estado próprio de cada classe", () => {
        let alvo = novoJogador(9, "Alvo", 1000, 1);

        let thor = new Guerreiro(1, "Thor", 100, 20, 5);
        thor.usarHabilidade([alvo]);
        thor.receberDano(60);
        thor.restaurar();
        assert.equal(thor.vida, 100);
        assert.equal(thor.energia, 100);
        assert.equal(thor.bonusAtaque, 5);

        let merlin = new Mago(2, "Merlin", 80, 15, 40);
        merlin.usarHabilidade([alvo]);
        merlin.receberDano(80);
        assert.equal(merlin.estaVivo(), false);
        merlin.restaurar();
        assert.equal(merlin.estaVivo(), true);
        assert.equal(merlin.energia, 40);

        let uther = new Paladino(3, "Uther", 100, 10, 0.3);
        uther.receberDano(100);
        uther.restaurar();
        assert.equal(uther.fe, 0);
        assert.equal(uther.vida, 100);

        let kel = new Necromante(4, "Kel", 100, 10);
        kel.usarHabilidade([alvo]);
        kel.restaurar();
        assert.equal(kel.servos.length, 0);

        let chronos = new Cronomante(5, "Chronos", 100, 10);
        chronos.receberDano(20);
        chronos.restaurar();
        assert.deepEqual(chronos.historicoVida, []);
        assert.equal(chronos.podeUsarHabilidade(), false);
    });

    it("Cronomante: o Rebobinar volta a vida de 2 golpes atrás e causa 75% da cura como dano", () => {
        let chronos = new Cronomante(1, "Chronos", 100, 10);
        let alvo = novoJogador(2, "Alvo", 100, 1);
        assert.equal(chronos.podeUsarHabilidade(), false);

        chronos.receberDano(20);
        chronos.receberDano(30);
        chronos.receberDano(10);
        assert.equal(chronos.vida, 40);
        assert.equal(chronos.podeUsarHabilidade(), true);

        let rebobinar = chronos.usarHabilidade([alvo]);
        assert.equal(chronos.vida, 80);
        assert.equal(rebobinar.valor, 30);
        assert.equal(alvo.vida, 70);
        assert.equal(chronos.podeUsarHabilidade(), false);
    });

    it("Cronomante: chamar o Rebobinar sem nada a voltar lança HabilidadeSemEfeitoError e não gasta energia", () => {
        let chronos = new Cronomante(1, "Chronos", 100, 10);
        let alvo = novoJogador(2, "Alvo", 100, 1);

        assert.throws(() => chronos.usarHabilidade([alvo]), {
            name: "HabilidadeSemEfeitoError",
            message: "Chronos não pode usar a habilidade agora: ela não teria efeito."
        });
        assert.equal(chronos.energia, 100);
        assert.equal(alvo.vida, 100);

        // A vida de 2 golpes atrás já foi recuperada pela cura: também não há o que voltar.
        chronos.receberDano(20);
        chronos.recuperarVida(20);
        assert.throws(() => chronos.usarHabilidade([alvo]), HabilidadeSemEfeitoError);
        assert.equal(chronos.energia, 100);
    });

    it("atributos inválidos no cadastro lançam AtributoInvalidoError", () => {
        assert.throws(() => novoJogador(1, "Ana", 0, 10), {
            name: "AtributoInvalidoError",
            message: "Vida e força de ataque devem ser maiores que zero."
        });
        assert.throws(() => novoJogador(1, "Ana", 100, -5), AtributoInvalidoError);
        assert.throws(() => new Mago(1, "Merlin", 100, 10, 101), {
            name: "AtributoInvalidoError",
            message: "A energia deve estar entre 0 e 100."
        });
        assert.throws(() => new Guerreiro(1, "Thor", 100, 10, -1), AtributoInvalidoError);
        assert.throws(() => new Arqueiro(1, "Legolas", 100, 10, 1.5), AtributoInvalidoError);
        assert.throws(() => new Paladino(1, "Artus", 100, 10, 0.8), AtributoInvalidoError);
    });

    it("habilidade sem alvo válido lança AlvoInvalidoError e não gasta energia", () => {
        let merlin = new Mago(1, "Merlin", 100, 10, 100);
        let caido = novoJogador(2, "Caído", 10, 1);
        caido.receberDano(10);
        assert.throws(() => merlin.usarHabilidade([caido]), {
            name: "AlvoInvalidoError",
            message: "Merlin não tem alvos válidos para a habilidade."
        });
        assert.throws(() => merlin.usarHabilidade([merlin]), AlvoInvalidoError);
        assert.throws(() => merlin.usarHabilidade([]), AlvoInvalidoError);
        assert.equal(merlin.energia, 100);
    });
});
