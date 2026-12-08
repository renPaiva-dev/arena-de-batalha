import { Jogador } from "../modelos/Jogador.js";
import { Guerreiro } from "../modelos/Guerreiro.js";
import { Mago } from "../modelos/Mago.js";
import { Arqueiro } from "../modelos/Arqueiro.js";
import { Paladino } from "../modelos/Paladino.js";
import { Cronomante } from "../modelos/Cronomante.js";
import { Necromante } from "../modelos/Necromante.js";
import { ClasseId } from "./FabricaPersonagens.js";
import { EfeitosTurno } from "./Efeitos.js";
import { criarElemento, criarFlutuante, criarLinhaAtributo, criarMedidor } from "./Tela.js";

/**
 * Único lugar da interface que distingue uma classe da outra, e só para APRESENTAR:
 * lê getters públicos e devolve elementos. Não calcula nada do jogo.
 */

const ROTULOS: Record<ClasseId, string> = {
    guerreiro: "Guerreiro",
    mago: "Mago",
    arqueiro: "Arqueiro",
    paladino: "Paladino",
    cronomante: "Cronomante",
    necromante: "Necromante"
};

export function identificarClasse(jogador: Jogador): ClasseId | null {
    if (jogador instanceof Necromante) return "necromante";
    if (jogador instanceof Paladino) return "paladino";
    if (jogador instanceof Cronomante) return "cronomante";
    if (jogador instanceof Arqueiro) return "arqueiro";
    if (jogador instanceof Mago) return "mago";
    if (jogador instanceof Guerreiro) return "guerreiro";
    return null;
}

export function rotuloDaClasse(jogador: Jogador): string {
    let classe = identificarClasse(jogador);
    return classe == null ? "Combatente" : ROTULOS[classe];
}

/** Linhas de atributos próprios da classe (além de força de ataque). */
export function criarAtributosExtras(jogador: Jogador): HTMLElement[] {
    let linhas: HTMLElement[] = [];
    if (jogador instanceof Guerreiro) {
        linhas.push(criarLinhaAtributo("Bônus de ataque", String(jogador.bonusAtaque)));
    }
    if (jogador instanceof Arqueiro) {
        linhas.push(criarLinhaAtributo("Chance de crítico", `${Math.round(jogador.chanceCritico * 100)}%`));
    }
    if (jogador instanceof Paladino) {
        linhas.push(criarLinhaAtributo("Fé", String(jogador.fe)));
        linhas.push(criarLinhaAtributo("Redução de dano atual", `${Math.round(jogador.reducaoAtual * 100)}%`));
    }
    if (jogador instanceof Cronomante) {
        let historico = jogador.historicoVida;
        linhas.push(criarLinhaAtributo("Vida antes dos últimos golpes",
            historico.length == 0 ? "nenhuma" : historico.join(", ")));
    }
    return linhas;
}

/** Bloco extra no fim do card. Hoje só o Necromante tem um: a lista de servos. */
export function criarBlocoEspecial(jogador: Jogador, efeitos: EfeitosTurno | null = null): HTMLElement | null {
    if (jogador instanceof Necromante) {
        return criarBlocoServos(jogador, efeitos);
    }
    return null;
}

function criarBlocoServos(necromante: Necromante, efeitos: EfeitosTurno | null): HTMLElement {
    let bloco = criarElemento("div", "servos");
    bloco.append(criarElemento("p", "servos-titulo", "Servos"));

    let servos = necromante.servos;
    if (servos.length == 0) {
        bloco.append(criarElemento("p", "vazio", "Nenhum servo invocado."));
        return bloco;
    }

    // Efeitos vêm da comparação antes/depois: servo novo "emerge", servo drenado mostra a diferença.
    let primeiroNovo = efeitos?.servosNovos.get(necromante.id) ?? servos.length;
    let variacoes = efeitos?.variacaoServos.get(necromante.id) ?? [];

    let lista = criarElemento("ul", "servos-lista");
    for (let i = 0; i < servos.length; i++) {
        let servo = servos[i];
        let classes = "servo";
        if (servo.vida <= 0) classes += " servo-caido";
        if (i >= primeiroNovo) classes += " servo-novo";
        let item = criarElemento("li", classes);
        item.append(criarMedidor(servo.nome, servo.vida, servo.vidaMaxima, "medidor-servo"));
        if (variacoes[i] != undefined && variacoes[i] != 0) {
            item.append(criarFlutuante(variacoes[i]));
        }
        lista.append(item);
    }
    bloco.append(lista);
    return bloco;
}