import { Jogador } from "../modelos/Jogador.js";
import { criarAtributosExtras, criarBlocoEspecial, criarMedidoresExtras, identificarClasse, rotuloDaClasse, rotuloDaEnergia } from "./DetalhesDaClasse.js";
import { criarSprite } from "./Sprites.js";
import { EfeitosTurno } from "./Efeitos.js";
import { buscar, criarElemento, criarFlutuante, criarLinhaAtributo, criarMedidor, limpar } from "./Tela.js";
import { vidaBaixa } from "./Visual.js";

export interface OpcoesCartas {
    efeitos?: EfeitosTurno | null;
    portador?: Jogador | null;
    equipe?: (jogador: Jogador) => string | null;
}

export class PainelPersonagens {
    private _raiz: HTMLElement;
    private _aoRemover: ((id: number) => void) | null = null;

    private static readonly ESCALA_ENERGIA = 100;

    constructor(idRaiz: string) {
        this._raiz = buscar<HTMLElement>(idRaiz);
    }

    aoRemover(acao: (id: number) => void): void {
        this._aoRemover = acao;
    }

    renderizar(jogadores: Jogador[], opcoes: OpcoesCartas = {}): void {
        limpar(this._raiz);
        if (jogadores.length == 0) {
            this._raiz.append(criarElemento("p", "vazio",
                "Nenhum combatente cadastrado ainda. Use o formulário acima para convocar o primeiro."));
            return;
        }
        for (let i = 0; i < jogadores.length; i++) {
            this._raiz.append(this.criarCarta(jogadores[i], opcoes));
        }
    }

    private criarCarta(jogador: Jogador, opcoes: OpcoesCartas): HTMLElement {
        let vivo = jogador.estaVivo();
        let efeitos = opcoes.efeitos ?? null;
        let variacao = efeitos?.variacaoVida.get(jogador.id) ?? 0;
        let baixa = vidaBaixa(jogador.vida, jogador.vidaMaxima);
        let portador = vivo && opcoes.portador === jogador;

        let classes = "carta";
        if (!vivo) classes += " derrotado";
        if (efeitos?.atores.has(jogador.nome)) classes += " ator";
        if (variacao < 0) classes += " atingida";
        if (variacao > 0) classes += " curada";
        if (baixa) classes += " vida-baixa";
        if (portador) classes += " portador";

        let carta = criarElemento("article", classes);
        let classe = identificarClasse(jogador);
        carta.dataset.classe = classe ?? "desconhecida";
        carta.dataset.id = String(jogador.id);

        let topo = criarElemento("header", "carta-topo");
        let retrato = criarElemento("div", "retrato");
        retrato.append(criarSprite(classe));
        topo.append(retrato);
        let identificacao = criarElemento("div", "identificacao");
        identificacao.append(criarElemento("h3", undefined, vivo ? jogador.nome : `${jogador.nome} †`));
        identificacao.append(criarElemento("p", "carta-classe", rotuloDaClasse(jogador)));
        if (portador) {
            identificacao.append(criarElemento("p", "selo selo-coroa", "♛ Portador da coroa"));
        }
        if (opcoes.equipe != undefined) {
            let equipe = opcoes.equipe(jogador);
            if (equipe != null) {
                let tipo = equipe == "Equipe A" ? "selo-equipe-a" : "selo-equipe-b";
                identificacao.append(criarElemento("p", "selo " + tipo, equipe));
            }
        }
        if (baixa) {
            identificacao.append(criarElemento("p", "selo selo-alerta", "Vida baixa"));
        }
        topo.append(identificacao);
        carta.append(topo);

        carta.append(criarMedidor("Vida", jogador.vida, jogador.vidaMaxima, "medidor-vida"));
        carta.append(criarMedidor(rotuloDaEnergia(jogador), jogador.energia, PainelPersonagens.ESCALA_ENERGIA, "medidor-energia"));
        let medidoresExtras = criarMedidoresExtras(jogador);
        for (let i = 0; i < medidoresExtras.length; i++) {
            carta.append(medidoresExtras[i]);
        }

        let atributos = criarElemento("dl", "atributos");
        atributos.append(criarLinhaAtributo("Força de ataque", String(jogador.forcaAtaque)));
        let extras = criarAtributosExtras(jogador);
        for (let i = 0; i < extras.length; i++) {
            atributos.append(extras[i]);
        }
        carta.append(atributos);

        carta.append(this.criarHabilidade(jogador, vivo));

        let especial = criarBlocoEspecial(jogador, efeitos);
        if (especial != null) {
            carta.append(especial);
        }

        let remover = criarElemento("button", "botao-secundario carta-remover", "Remover");
        remover.type = "button";
        remover.setAttribute("aria-label", `Remover ${jogador.nome}`);
        remover.addEventListener("click", () => {
            if (this._aoRemover != null) {
                this._aoRemover(jogador.id);
            }
        });
        carta.append(remover);

        if (variacao != 0) {
            carta.append(criarFlutuante(variacao));
        }
        return carta;
    }

    private criarHabilidade(jogador: Jogador, vivo: boolean): HTMLElement {
        let bloco = criarElemento("div", "habilidade");
        let pronta = vivo && jogador.podeUsarHabilidade();
        let estado = "Derrotado";
        if (vivo) {
            estado = pronta ? "Habilidade pronta" : "Habilidade indisponível agora";
        }
        bloco.append(criarElemento("p", pronta ? "habilidade-estado pronta" : "habilidade-estado", estado));
        bloco.append(criarElemento("p", "habilidade-custo", `Custo: ${jogador.custoHabilidade()} de energia`));
        bloco.append(criarElemento("p", "habilidade-descricao", jogador.descreverHabilidade()));
        return bloco;
    }
}