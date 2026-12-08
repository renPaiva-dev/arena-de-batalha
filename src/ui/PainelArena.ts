import { buscar } from "./Tela.js";

export type EstadoArena = "sem-batalha" | "parada" | "executando" | "encerrada";

/** Botões e linha de andamento da arena. Só habilita/desabilita e mostra texto. */
export class PainelArena {
    private _proximo: HTMLButtonElement;
    private _executar: HTMLButtonElement;
    private _pular: HTMLButtonElement;
    private _reiniciar: HTMLButtonElement;
    private _estado: HTMLElement;

    constructor() {
        this._proximo = buscar<HTMLButtonElement>("btn-proximo-turno");
        this._executar = buscar<HTMLButtonElement>("btn-executar-ate-fim");
        this._pular = buscar<HTMLButtonElement>("btn-pular");
        this._reiniciar = buscar<HTMLButtonElement>("btn-reiniciar");
        this._estado = buscar<HTMLElement>("estado-batalha");
        this.definirEstado("sem-batalha");
    }

    aoProximoTurno(acao: () => void): void { this._proximo.addEventListener("click", acao); }
    aoExecutar(acao: () => void): void { this._executar.addEventListener("click", acao); }
    aoPular(acao: () => void): void { this._pular.addEventListener("click", acao); }
    aoReiniciar(acao: () => void): void { this._reiniciar.addEventListener("click", acao); }

    definirEstado(estado: EstadoArena): void {
        let parada = estado == "parada";
        let executando = estado == "executando";
        this._proximo.disabled = !parada;
        this._executar.disabled = !(parada || executando);
        this._executar.textContent = executando ? "Pausar" : "Executar até o fim";
        this._pular.hidden = !executando;
        this._pular.disabled = !executando;
        this._reiniciar.disabled = !(parada || estado == "encerrada");
    }

    mostrarStatus(texto: string): void {
        this._estado.textContent = texto;
    }
}