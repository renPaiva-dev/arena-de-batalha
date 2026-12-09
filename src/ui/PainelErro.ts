
export function mensagemDeErro(erro: unknown): string {
    if (erro instanceof Error && erro.message.trim() != "") {
        return erro.message;
    }
    if (typeof erro == "string" && erro.trim() != "") {
        return erro;
    }
    return "Algo inesperado aconteceu. Tente novamente.";
}

export class PainelErro {
    private _raiz: HTMLElement;
    private _mensagem: HTMLElement;

    constructor(idRaiz: string) {
        let raiz = document.getElementById(idRaiz);
        if (raiz == null) {
            throw new Error(`Elemento #${idRaiz} não encontrado no HTML.`);
        }
        this._raiz = raiz;
        this._mensagem = this.buscar("mensagem");

        let fechar = this.buscar("fechar");
        fechar.addEventListener("click", () => this.limpar());
    }

    exibir(mensagem: string): void {
        this._mensagem.textContent = mensagem;
        this._raiz.hidden = false;
    }

    limpar(): void {
        this._mensagem.textContent = "";
        this._raiz.hidden = true;
    }

    tratar(erro: unknown): void {
        this.exibir(mensagemDeErro(erro));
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