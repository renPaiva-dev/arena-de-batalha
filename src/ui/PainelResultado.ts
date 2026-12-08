import { ResultadoBatalha } from "../batalhas/ModoBatalha.js";
import { buscar, criarElemento, criarLinhaAtributo, limpar } from "./Tela.js";

/** Desfecho da batalha: lê só o ResultadoBatalha devolvido pelo domínio. */
export class PainelResultado {
    private _secao: HTMLElement;
    private _conteudo: HTMLElement;

    constructor() {
        this._secao = buscar<HTMLElement>("resultado");
        this._conteudo = buscar<HTMLElement>("resultado-conteudo");
    }

    mostrar(resultado: ResultadoBatalha): void {
        limpar(this._conteudo);
        let vencedores = resultado.vencedores;

        let titulo = criarElemento("h3", "resultado-titulo");
        titulo.tabIndex = -1;
        if (vencedores.length == 0) {
            titulo.textContent = "Ninguém reivindicou a vitória";
        } else if (vencedores.length == 1) {
            titulo.textContent = `Vitória de ${vencedores[0].nome}`;
        } else {
            titulo.textContent = "Vitória compartilhada";
        }
        this._conteudo.append(titulo);

        if (vencedores.length == 0) {
            this._conteudo.append(criarElemento("p", "vazio", "A batalha terminou sem vencedores."));
        } else {
            let lista = criarElemento("ul", "resultado-lista");
            for (let i = 0; i < vencedores.length; i++) {
                let v = vencedores[i];
                lista.append(criarElemento("li", undefined, `${v.nome}: ${v.vida}/${v.vidaMaxima} de vida restante`));
            }
            this._conteudo.append(lista);
        }

        let dados = criarElemento("dl", "atributos resultado-dados");
        dados.append(criarLinhaAtributo("Modo", resultado.modo));
        dados.append(criarLinhaAtributo("Turnos", String(resultado.turnos)));
        dados.append(criarLinhaAtributo("Ações registradas", String(resultado.registro.length)));
        this._conteudo.append(dados);

        this._secao.hidden = false;
        let reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        this._secao.scrollIntoView({ behavior: reduzir ? "auto" : "smooth", block: "nearest" });
        titulo.focus({ preventScroll: true });
    }

    ocultar(): void {
        limpar(this._conteudo);
        this._secao.hidden = true;
    }
}