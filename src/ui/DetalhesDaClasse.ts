import { Jogador } from "../modelos/Jogador.js";
import { CAMPOS_EXTRAS, ClasseId } from "./FabricaPersonagens.js";
import { EfeitosTurno } from "./Efeitos.js";
import { criarElemento, criarFlutuante, criarLinhaAtributo, criarMedidor } from "./Tela.js";

// Chave visual da classe (sprite e cor), derivada do nome que o próprio personagem informa.
export function identificarClasse(jogador: Jogador): ClasseId | null {
    let chave = jogador.nomeClasse().toLowerCase();
    return chave in CAMPOS_EXTRAS ? chave as ClasseId : null;
}

export function criarMedidoresExtras(jogador: Jogador): HTMLElement[] {
    let medidores: HTMLElement[] = [];
    let extras = jogador.medidoresExtras();
    for (let i = 0; i < extras.length; i++) {
        let m = extras[i];
        medidores.push(criarMedidor(m.rotulo, m.atual, m.maximo, `medidor-${m.chave}`));
    }
    return medidores;
}

export function criarAtributosExtras(jogador: Jogador): HTMLElement[] {
    let linhas: HTMLElement[] = [];
    let extras = jogador.atributosExtras();
    for (let i = 0; i < extras.length; i++) {
        linhas.push(criarLinhaAtributo(extras[i].rotulo, extras[i].valor));
    }
    return linhas;
}

export function criarBlocoServos(jogador: Jogador, efeitos: EfeitosTurno | null = null): HTMLElement | null {
    let servos = jogador.servos;
    if (servos.length == 0) {
        return null;
    }

    let bloco = criarElemento("div", "servos");
    bloco.append(criarElemento("p", "servos-titulo", "Servos"));

    let primeiroNovo = efeitos?.servosNovos.get(jogador.id) ?? servos.length;
    let variacoes = efeitos?.variacaoServos.get(jogador.id) ?? [];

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
