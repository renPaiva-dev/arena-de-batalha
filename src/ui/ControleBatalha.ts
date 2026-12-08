import { Jogo } from "../Jogo.js";
import { ModoBatalha } from "../batalhas/ModoBatalha.js";
import { ResultadoAcao } from "../modelos/ResultadoAcao.js";
import { identificarClasse } from "./DetalhesDaClasse.js";
import { descreverEstado, portadorDe } from "./DetalhesDoModo.js";
import { compararInstantaneos, tirarInstantaneos } from "./Efeitos.js";
import { PainelArena } from "./PainelArena.js";
import { PainelErro } from "./PainelErro.js";
import { PainelLog } from "./PainelLog.js";
import { PainelPersonagens } from "./PainelPersonagens.js";
import { PainelResultado } from "./PainelResultado.js";

// Intervalo entre turnos no "Executar até o fim". É só ritmo de apresentação.
const RITMO_MS = 1100;

/**
 * Conduz a batalha na tela: pede turnos ao domínio (`executarTurno`), e repassa
 * o que voltou (ResultadoAcao / ResultadoBatalha) aos painéis. Quem decide dano,
 * cura, alvo e vencedor é sempre o domínio. Todo erro vai para o banner.
 */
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

    /** Recebe uma batalha preparada e deixa a arena pronta para o primeiro turno. */
    definir(batalha: ModoBatalha): void {
        this.interromper();
        this._batalha = batalha;
        this._log.limpar();
        this._resultado.ocultar();
        this._personagens.renderizar(this._jogo.listarJogadores(), { portador: portadorDe(batalha) });
        this._arena.definirEstado("parada");
        this._arena.mostrarStatus(`Batalha pronta. ${descreverEstado(batalha)}`);
        this.ambientar(false);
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

    /** Alterna entre rodar os turnos em sequência (com pausa entre eles) e pausar. */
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

    /** Roda os turnos restantes de uma vez, sem pausas. */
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
            return; // finalizar() já cuidou do resto
        }
        this._temporizador = window.setTimeout(() => this.passoAutomatico(), RITMO_MS);
    }

    /** Executa até `limite` turnos. Devolve false se o domínio lançou erro (já exibido no banner). */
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

        // No turno 0 sempre pedimos o turno ao domínio: é ele quem valida os participantes.
        while (executados < limite && (batalha.turno == 0 || !batalha.terminou())) {
            let acoes = this._erro.executarSeguro(() => batalha.executarTurno());
            if (acoes == undefined) {
                ok = false;
                break;
            }
            this._log.adicionarTurno(batalha.turno, acoes, (nome) => this.classeDe(nome));
            todas.push(...acoes);
            executados++;
        }

        if (executados > 0) {
            let efeitos = compararInstantaneos(antes, tirarInstantaneos(jogadores), todas);
            this._personagens.renderizar(jogadores, { efeitos: efeitos, portador: portadorDe(batalha) });
        }

        if (!ok) {
            this._arena.definirEstado("parada");
            this._arena.mostrarStatus(descreverEstado(batalha));
            return false;
        }
        if (batalha.terminou()) {
            this.finalizar(batalha);
        } else {
            this._arena.mostrarStatus(descreverEstado(batalha));
            this.ambientar(true);
        }
        return true;
    }

    private finalizar(batalha: ModoBatalha): void {
        this.interromper();
        this._arena.definirEstado("encerrada");
        this._arena.mostrarStatus(`Batalha encerrada no turno ${batalha.turno}.`);
        this.ambientar(false);
        this._erro.executarSeguro(() => this._resultado.mostrar(batalha.resultado()));
    }

    private interromper(): void {
        if (this._temporizador != null) {
            window.clearTimeout(this._temporizador);
            this._temporizador = null;
        }
        this._executando = false;
    }

    private classeDe(nome: string): string | null {
        let jogadores = this._jogo.listarJogadores();
        for (let i = 0; i < jogadores.length; i++) {
            if (jogadores[i].nome == nome) {
                return identificarClasse(jogadores[i]);
            }
        }
        return null;
    }

    // As laterais de RPG reagem a esta classe (só visual).
    private ambientar(emBatalha: boolean): void {
        document.body.classList.toggle("em-batalha", emBatalha);
    }
}