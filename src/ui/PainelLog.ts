import { ResultadoAcao } from "../modelos/ResultadoAcao.js";
import { buscar, criarElemento, limpar } from "./Tela.js";
import { classeDoTipo, glifoDoTipo } from "./Visual.js";

/**
 * Log em forma de grimório: uma "página" por turno, uma entrada por ResultadoAcao.
 * Só imprime `mensagem` e `tipo`, que já vêm prontos do domínio.
 */
export class PainelLog {
    private _raiz: HTMLElement;
    private _vazio: boolean = true;
    private _paginaAtual: HTMLElement | null = null;

    constructor(idRaiz: string) {
        this._raiz = buscar<HTMLElement>(idRaiz);
        this.limpar();
    }

    limpar(): void {
        limpar(this._raiz);
        this._raiz.append(criarElemento("p", "vazio",
            "Nenhuma página escrita. O registro começa quando a batalha for executada."));
        this._vazio = true;
        this._paginaAtual = null;
    }

    /** `classeDoAtor` devolve o id da classe de quem agiu (ou null); serve só para colorir o glifo. */
    adicionarTurno(numero: number, acoes: ResultadoAcao[], classeDoAtor: (nome: string) => string | null): void {
        if (this._vazio) {
            limpar(this._raiz);
            this._vazio = false;
        }
        if (this._paginaAtual != null) {
            this._paginaAtual.classList.remove("pagina-atual");
        }

        let pagina = criarElemento("section", "pagina pagina-atual");
        pagina.append(criarElemento("h3", undefined, `Turno ${numero}`));
        let lista = criarElemento("ol", "entradas");
        if (acoes.length == 0) {
            lista.append(criarElemento("li", "vazio", "Ninguém agiu neste turno."));
        }
        for (let i = 0; i < acoes.length; i++) {
            let item = criarElemento("li", `entrada ${classeDoTipo(acoes[i].tipo)}`);
            let classe = classeDoAtor(acoes[i].ator);
            if (classe != null) {
                item.dataset.classe = classe;
            }
            let glifo = criarElemento("span", "glifo", glifoDoTipo(acoes[i].tipo));
            glifo.setAttribute("aria-hidden", "true");
            item.append(glifo, criarElemento("span", "entrada-texto", acoes[i].mensagem));
            item.style.animationDelay = `${i * 140}ms`;
            lista.append(item);
        }
        pagina.append(lista);
        this._raiz.append(pagina);
        this._paginaAtual = pagina;
        this._raiz.scrollTop = this._raiz.scrollHeight;
    }
}