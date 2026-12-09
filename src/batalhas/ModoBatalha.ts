import { Jogador } from "../modelos/Jogador.js";
import { ResultadoAcao } from "../modelos/ResultadoAcao.js";
import { BatalhaInvalidaError } from "../excecoes/ExcecoesDoJogo.js";

export interface ResultadoBatalha {
    modo: string;
    vencedores: Jogador[];
    turnos: number;
    registro: ResultadoAcao[];
}

export abstract class ModoBatalha {
    private _nome: string;
    private _turno: number = 0;
    private _limiteTurnos: number;
    private _registro: ResultadoAcao[] = [];

    constructor(nome: string, limiteTurnos: number = 100) {
        if (limiteTurnos <= 0) {
            throw new BatalhaInvalidaError("o limite de turnos deve ser maior que zero");
        }
        this._nome = nome;
        this._limiteTurnos = limiteTurnos;
    }

    get nome() {
        return this._nome;
    }

    get turno() {
        return this._turno;
    }

    get limiteTurnos() {
        return this._limiteTurnos;
    }

    get registro(): ResultadoAcao[] {
        return this._registro.slice();
    }

    protected abstract validar(): void;

    protected abstract jogarTurno(): ResultadoAcao[];

    protected abstract definirVencedores(): Jogador[];

    verificar(): void {
        this.validar();
    }

    executarTurno(): ResultadoAcao[] {
        if (this._turno == 0) {
            this.validar();
        }
        if (this.terminou()) {
            throw new BatalhaInvalidaError(`a batalha ${this._nome} já terminou`);
        }
        this._turno++;
        let acoes = this.jogarTurno();
        for (let i = 0; i < acoes.length; i++) {
            this._registro.push(acoes[i]);
        }
        return acoes;
    }

    executar(): ResultadoBatalha {
        this.validar();
        while (!this.terminou()) {
            this.executarTurno();
        }
        return this.resultado();
    }

    terminou(): boolean {
        return this.definirVencedores().length > 0 || this._turno >= this._limiteTurnos;
    }

    resultado(): ResultadoBatalha {
        return {
            modo: this._nome,
            vencedores: this.definirVencedores(),
            turnos: this._turno,
            registro: this._registro.slice()
        };
    }

    protected agir(ator: Jogador, adversarios: Jogador[]): ResultadoAcao | null {
        let alvos = this.vivos(adversarios);
        if (!ator.estaVivo() || alvos.length == 0) {
            return null;
        }
        let alvo = this.escolherAlvo(alvos);
        if (ator.podeUsarHabilidade()) {
            let alvosHabilidade: Jogador[] = [alvo];
            for (let i = 0; i < alvos.length; i++) {
                if (alvos[i] != alvo) {
                    alvosHabilidade.push(alvos[i]);
                }
            }
            return ator.usarHabilidade(alvosHabilidade);
        }
        return ator.atacar(alvo);
    }

    protected escolherAlvo(adversarios: Jogador[]): Jogador {
        let alvo = adversarios[0];
        for (let i = 1; i < adversarios.length; i++) {
            if (adversarios[i].vida < alvo.vida) {
                alvo = adversarios[i];
            }
        }
        return alvo;
    }

    protected vivos(jogadores: Jogador[]): Jogador[] {
        let vivos: Jogador[] = [];
        for (let i = 0; i < jogadores.length; i++) {
            if (jogadores[i].estaVivo()) {
                vivos.push(jogadores[i]);
            }
        }
        return vivos;
    }
}
