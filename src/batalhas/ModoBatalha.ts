import { Jogador } from "../modelos/Jogador.js";
import { ResultadoAcao } from "../modelos/ResultadoAcao.js";

export interface ResultadoBatalha {
    modo: string;
    /** Vazio quando a batalha termina empatada (limite de turnos atingido). */
    vencedores: Jogador[];
    turnos: number;
    registro: ResultadoAcao[];
}

/**
 * Base de todos os modos de batalha (Template Method).
 * Cuida do que é comum: validação, contagem e limite de turnos e registro
 * das ações. Cada modo implementa só as próprias regras.
 */
export abstract class ModoBatalha {
    private _nome: string;
    private _turno: number = 0;
    private _limiteTurnos: number;
    private _registro: ResultadoAcao[] = [];
    private _validado: boolean = false;

    constructor(nome: string, limiteTurnos: number = 100) {
        if (limiteTurnos <= 0) {
            throw new Error("O limite de turnos deve ser maior que zero.");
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
        return [...this._registro];
    }

    /** Regras de entrada do modo: lança erro se a batalha não puder acontecer. */
    protected abstract validar(): void;

    /** Executa um turno do modo e devolve as ações feitas nele. */
    protected abstract jogarTurno(): ResultadoAcao[];

    /** Devolve os vencedores, ou uma lista vazia enquanto ninguém venceu. */
    protected abstract definirVencedores(): Jogador[];

    /** Executa um único turno. A interface pode chamar a cada clique. */
    executarTurno(): ResultadoAcao[] {
        this.garantirValidacao();
        if (this.terminou()) {
            // TODO(Samuel): trocar por BatalhaInvalidaError
            throw new Error(`A batalha ${this._nome} já terminou.`);
        }
        this._turno++;
        const acoes = this.jogarTurno();
        this._registro.push(...acoes);
        return acoes;
    }

    /** Executa turnos até a batalha terminar. */
    executar(): ResultadoBatalha {
        this.garantirValidacao();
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
            registro: this.registro,
        };
    }

    /**
     * Ação automática de um personagem: usa a habilidade quando tem energia
     * e, se não tiver, faz o ataque básico. O alvo preferido vai primeiro.
     */
    protected agir(ator: Jogador, adversarios: Jogador[]): ResultadoAcao | null {
        const alvos = this.vivos(adversarios);
        if (!ator.estaVivo() || alvos.length == 0) {
            return null;
        }
        const alvo = this.escolherAlvo(alvos);
        if (ator.podeUsarHabilidade()) {
            return ator.usarHabilidade([alvo, ...alvos.filter(outro => outro !== alvo)]);
        }
        return ator.atacar(alvo);
    }

    /** Estratégia padrão: ataca o adversário vivo com menos vida. */
    protected escolherAlvo(adversarios: Jogador[]): Jogador {
        return adversarios.reduce((menor, atual) => atual.vida < menor.vida ? atual : menor);
    }

    protected vivos(jogadores: Jogador[]): Jogador[] {
        return jogadores.filter(jogador => jogador.estaVivo());
    }

    private garantirValidacao(): void {
        if (!this._validado) {
            this.validar();
            this._validado = true;
        }
    }
}
