
export function mensagemDeErro(erro: unknown): string {
    if (erro instanceof Error && erro.message.trim() != "") {
        return erro.message;
    }
    if (typeof erro == "string" && erro.trim() != "") {
        return erro;
    }
    return "Algo inesperado aconteceu. Tente novamente.";
}

export function tipoDeErro(erro: unknown): string | null {
    if (erro instanceof Error && erro.name != "Error") {
        return erro.name;
    }
    return null;
}

export class PainelErro {
    private _raiz: HTMLElement;
    private _mensagem: HTMLElement;
    private _tipo: HTMLElement;

    constructor(idRaiz: string) {
        let raiz = document.getElementById(idRaiz);
        if (raiz == null) {
            throw new Error(`Elemento #${idRaiz} não encontrado no HTML.`);
        }
        this._raiz = raiz;
        this._mensagem = this.buscar("mensagem");
        this._tipo = this.buscar("tipo");

        let fechar = this.buscar("fechar");
        fechar.addEventListener("click", () => this.limpar());
    }

    exibir(mensagem: string, tipo: string | null = null): void {
        this._mensagem.textContent = mensagem;
        this._tipo.textContent = tipo ?? "";
        this._tipo.hidden = tipo == null;
        this._raiz.hidden = false;
    }

    limpar(): void {
        this._mensagem.textContent = "";
        this._tipo.textContent = "";
        this._tipo.hidden = true;
        this._raiz.hidden = true;
    }

    tratar(erro: unknown): void {
        this.exibir(mensagemDeErro(erro), tipoDeErro(erro));
    }

    executarSeguro<T>(acao: () => T): T | undefined {
        this.limpar();
        try {
            return acao();
        } catch (erro) {
            this.tratar(erro);
            return undefined;
        }
    }

    private buscar(nome: string): HTMLElement {
        let elemento = this._raiz.querySelector<HTMLElement>(`[data-alerta="${nome}"]`);
        if (elemento == null) {
            throw new Error(`Elemento [data-alerta="${nome}"] não encontrado no banner de erro.`);
        }
        return elemento;
    }
}