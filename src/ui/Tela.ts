/**
 * Helpers genéricos de DOM. Não conhecem personagens nem regras de batalha.
 * Todo texto entra por textContent (nunca innerHTML), então nomes digitados
 * pelo usuário não podem injetar HTML.
 */

export function buscar<T extends HTMLElement>(id: string): T {
    let elemento = document.getElementById(id);
    if (elemento == null) {
        throw new Error(`Elemento #${id} não encontrado no HTML.`);
    }
    return elemento as T;
}

export function criarElemento<K extends keyof HTMLElementTagNameMap>(
    tag: K, classe?: string, texto?: string): HTMLElementTagNameMap[K] {
    let elemento = document.createElement(tag);
    if (classe != undefined) {
        elemento.className = classe;
    }
    if (texto != undefined) {
        elemento.textContent = texto;
    }
    return elemento;
}

export function limpar(elemento: HTMLElement): void {
    while (elemento.firstChild != null) {
        elemento.removeChild(elemento.firstChild);
    }
}

/**
 * Barra de medição (vida, energia, vida de servo).
 * Só desenha os números recebidos. `maximo` é a escala da barra.
 */
export function criarMedidor(rotulo: string, atual: number, maximo: number, classe: string): HTMLElement {
    let medidor = criarElemento("div", `medidor ${classe}`);

    let cabecalho = criarElemento("div", "medidor-rotulo");
    cabecalho.append(criarElemento("span", undefined, rotulo));
    cabecalho.append(criarElemento("span", undefined, `${atual}/${maximo}`));

    let trilho = criarElemento("div", "medidor-trilho");
    let preenchimento = criarElemento("div", "medidor-preenchimento");
    let proporcao = maximo > 0 ? atual / maximo : 0;
    preenchimento.style.width = `${Math.max(0, Math.min(1, proporcao)) * 100}%`;
    trilho.append(preenchimento);

    medidor.append(cabecalho, trilho);
    return medidor;
}

/** Linha "rótulo: valor" usada na lista de atributos do card. */
export function criarLinhaAtributo(rotulo: string, valor: string): HTMLElement {
    let linha = criarElemento("div", "atributo");
    linha.append(criarElemento("dt", undefined, rotulo));
    linha.append(criarElemento("dd", undefined, valor));
    return linha;
}

/** Número que sobe e some sobre um card (dano em vermelho, cura em verde). Remove-se sozinho. */
export function criarFlutuante(valor: number): HTMLElement {
    let texto = valor > 0 ? `+${valor}` : String(valor);
    let elemento = criarElemento("span", valor > 0 ? "flutuante cura" : "flutuante dano", texto);
    window.setTimeout(() => elemento.remove(), 1600);
    return elemento;
}