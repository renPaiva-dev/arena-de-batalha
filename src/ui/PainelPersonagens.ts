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
    private _aoRecuperarEnergia: ((id: number) => void) | null = null;

    private static readonly ESCALA_ENERGIA = 100;
    static readonly RECUPERACAO = 30;

    constructor(idRaiz: string) {
        this._raiz = buscar<HTMLElement>(idRaiz);
    }

    aoRemover(acao: (id: number) => void): void {
        this._aoRemover = acao;
    }

    aoRecuperarEnergia(acao: (id: number) => void): void {
        this._aoRecuperarEnergia = acao;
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
        let rodape = criarElemento("footer", "carta-rodape");
        rodape.append(this.criarBotaoRecuperar(jogador, vivo), remover);
        carta.append(rodape);

        if (variacao != 0) {
            carta.append(criarFlutuante(variacao));
        }
        return carta;
    }

    // Fica habilitado no personagem derrotado de propósito: quem recusa é o Jogo,
    // com JogadorDerrotadoError, e a mensagem aparece no banner de erro.
    private criarBotaoRecuperar(jogador: Jogador, vivo: boolean): HTMLButtonElement {
        let recurso = rotuloDaEnergia(jogador).toLowerCase();
        let botao = criarElemento("button", "botao-secundario carta-acao", `+${PainelPersonagens.RECUPERACAO} de ${recurso}`);
        botao.type = "button";
        botao.setAttribute("aria-label", `Recuperar ${PainelPersonagens.RECUPERACAO} de ${recurso} de ${jogador.nome}`);
        if (vivo && jogador.energia >= PainelPersonagens.ESCALA_ENERGIA) {
            botao.disabled = true;
            botao.title = `${rotuloDaEnergia(jogador)} já está cheia`;
        }
        botao.addEventListener("click", () => {
            if (this._aoRecuperarEnergia != null) {
                this._aoRecuperarEnergia(jogador.id);
            }
        });
        return botao;
    }

    private criarHabilidade(jogador: Jogador, vivo: boolean): HTMLElement {
        let bloco = criarElemento("div", "habilidade");
        let pronta = vivo && jogador.podeUsarHabilidade();
        let estado = "Derrotado";
        if (vivo) {
            estado = pronta ? "Pronta" : "Indisponível";
        }
        let cabecalho = criarElemento("div", "habilidade-cabecalho");
        cabecalho.append(criarElemento("p", pronta ? "habilidade-estado pronta" : "habilidade-estado", estado));
        let recurso = rotuloDaEnergia(jogador).toLowerCase();
        cabecalho.append(criarElemento("p", "habilidade-custo", `${jogador.custoHabilidade()} de ${recurso}`));
        bloco.append(cabecalho);
        bloco.append(this.criarDescricao(jogador.descreverHabilidade()));
        return bloco;
    }

    // "Golpe Furioso: aumenta..." vira o nome em negrito seguido da descrição.
    private criarDescricao(texto: string): HTMLElement {
        let paragrafo = criarElemento("p", "habilidade-descricao");
        let separador = texto.indexOf(": ");
        if (separador < 0) {
            paragrafo.textContent = texto;
            return paragrafo;
        }
        paragrafo.append(criarElemento("strong", "habilidade-nome", texto.slice(0, separador)));
        let resto = texto.slice(separador + 2);
        paragrafo.append(resto.charAt(0).toUpperCase() + resto.slice(1));
        return paragrafo;
    }
}
