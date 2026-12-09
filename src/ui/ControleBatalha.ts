import { Jogo } from "../Jogo.js";
import { ModoBatalha } from "../batalhas/ModoBatalha.js";
import { ResultadoAcao } from "../modelos/ResultadoAcao.js";
import { identificarClasse } from "./DetalhesDaClasse.js";
import { compararInstantaneos, tirarInstantaneos } from "./Efeitos.js";
import { PainelArena } from "./PainelArena.js";
import { PainelErro } from "./PainelErro.js";
import { PainelLog } from "./PainelLog.js";
import { PainelPersonagens } from "./PainelPersonagens.js";
import { PainelResultado } from "./PainelResultado.js";

const RITMO_MS = 1100;

export class ControleBatalha {
    private _batalha: ModoBatalha | null = null;
    private _executando: boolean = false;
    private _temporizador: number | null = null;

    private _jogo: Jogo;
    private _erro: PainelErro;
    private _arena: PainelArena;
    private _log: PainelLog;
    private _personagens: PainelPersonagens;
    private _resultado: PainelResultado;

    constructor(jogo: Jogo, erro: PainelErro, arena: PainelArena, log: PainelLog,
                personagens: PainelPersonagens, resultado: PainelResultado) {
        this._jogo = jogo;
        this._erro = erro;
        this._arena = arena;
        this._log = log;
        this._personagens = personagens;
        this._resultado = resultado;
    }

    definir(batalha: ModoBatalha): void {
        this.interromper();
        this._batalha = batalha;
        this._log.limpar();
        this._resultado.ocultar();
        this._personagens.renderizar(this._jogo.listarJogadores(), { papel: (jogador) => batalha.papelDe(jogador) });
        this._arena.definirEstado("parada");
        this._arena.mostrarStatus(`Batalha pronta. ${batalha.descreverEstado()}`);
        this.ambientar(false);
    }

    atualizarCartas(): void {
        const batalha = this._batalha;
        let jogadores = this._jogo.listarJogadores();
        if (batalha == null) {
            this._personagens.renderizar(jogadores);
            return;
        }
        this._personagens.renderizar(jogadores, { papel: (jogador) => batalha.papelDe(jogador) });
    }

    descartar(): void {
        this.interromper();
        this._batalha = null;
        this._log.limpar();
        this._resultado.ocultar();
        this._arena.definirEstado("sem-batalha");
        this._arena.mostrarStatus("Prepare uma batalha na seção Modo de batalha.");
        this.ambientar(false);
    }

    proximoTurno(): void {
        if (this._batalha != null) {
            this.executarTurnos(1);
        }
    }

    alternarExecucao(): void {
        if (this._batalha == null) {
            return;
        }
        if (this._executando) {
            this.interromper();
            this._arena.definirEstado("parada");
            return;
        }
        this._executando = true;
        this._arena.definirEstado("executando");
        this.passoAutomatico();
    }

    pular(): void {
        if (this._batalha == null) {
            return;
        }
        this.interromper();
        this.executarTurnos(Infinity);
    }

    private passoAutomatico(): void {
        if (!this._executando) {
            return;
        }
        let ok = this.executarTurnos(1);
        if (!ok) {
            this.interromper();
            return;
        }
        if (this._batalha == null || this._batalha.terminou()) {
            return;
        }
        this._temporizador = window.setTimeout(() => this.passoAutomatico(), RITMO_MS);
    }

    private executarTurnos(limite: number): boolean {
        const batalha = this._batalha;
        if (batalha == null) {
            return false;
        }
        let jogadores = this._jogo.listarJogadores();
        let antes = tirarInstantaneos(jogadores);
        let todas: ResultadoAcao[] = [];
        let executados = 0;
        let ok = true;

        while (executados < limite && (batalha.turno == 0 || !batalha.terminou())) {
            let acoes = this._erro.executarSeguro(() => batalha.executarTurno());
            if (acoes == undefined) {
                ok = false;
                break;
            }
            this._log.adicionarTurno(batalha.turno, acoes, (id) => this.classeDe(id));
            todas.push(...acoes);
            executados++;
        }

        if (executados > 0) {
            let efeitos = compararInstantaneos(antes, tirarInstantaneos(jogadores), todas);
            this._personagens.renderizar(jogadores, { efeitos: efeitos, papel: (jogador) => batalha.papelDe(jogador) });
        }

        if (!ok) {
            this._arena.definirEstado("parada");
            this._arena.mostrarStatus(batalha.descreverEstado());
            return false;
        }
        if (batalha.terminou()) {
            this.finalizar(batalha);
        } else {
            this._arena.mostrarStatus(batalha.descreverEstado());
            this.ambientar(true);
        }
        return true;
    }

    private finalizar(batalha: ModoBatalha): void {
        this.interromper();
        this._arena.definirEstado("encerrada");
        this._arena.mostrarStatus(`Batalha encerrada no turno ${batalha.turno}.`);
        this.ambientar(false);
        this._erro.executarSeguro(() => {
            this._resultado.mostrar(batalha.resultado());
        });
    }

    private interromper(): void {
        if (this._temporizador != null) {
            window.clearTimeout(this._temporizador);
            this._temporizador = null;
        }
        this._executando = false;
    }

    private classeDe(id: number): string | null {
        let jogador = this._jogo.consultar(id);
        return jogador == null ? null : identificarClasse(jogador);
    }

    private ambientar(emBatalha: boolean): void {
        document.body.classList.toggle("em-batalha", emBatalha);
    }
}