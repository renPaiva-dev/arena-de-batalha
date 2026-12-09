import { Jogador } from "../modelos/Jogador.js";
import { ResultadoAcao } from "../modelos/ResultadoAcao.js";
import { BatalhaInvalidaError } from "../excecoes/ExcecoesDoJogo.js";
import { ModoBatalha, PapelNaBatalha } from "./ModoBatalha.js";

export class Equipes extends ModoBatalha {
    private _equipeA: Jogador[];
    private _equipeB: Jogador[];

    constructor(equipeA: Jogador[], equipeB: Jogador[], limiteTurnos: number = 50) {
        super("Equipes", limiteTurnos);
        this._equipeA = equipeA.slice();
        this._equipeB = equipeB.slice();
    }

    get equipeA(): Jogador[] {
        return this._equipeA.slice();
    }

    get equipeB(): Jogador[] {
        return this._equipeB.slice();
    }

    descreverEstado(): string {
        return `${super.descreverEstado()} Equipe A: ${this.vivos(this._equipeA).length} de pé. `
            + `Equipe B: ${this.vivos(this._equipeB).length} de pé.`;
    }

    papelDe(jogador: Jogador): PapelNaBatalha | null {
        if (this._equipeA.indexOf(jogador) != -1) {
            return { chave: "equipe-a", rotulo: "Equipe A" };
        }
        if (this._equipeB.indexOf(jogador) != -1) {
            return { chave: "equipe-b", rotulo: "Equipe B" };
        }
        return null;
    }

    protected tituloResultado(vencedores: Jogador[]): string {
        let papel = vencedores.length > 0 ? this.papelDe(vencedores[0]) : null;
        if (papel != null) {
            return `Vitória da ${papel.rotulo}`;
        }
        return super.tituloResultado(vencedores);
    }

    protected validar(): void {
        if (this._equipeA.length == 0 || this._equipeB.length == 0) {
            throw new BatalhaInvalidaError("cada equipe precisa de pelo menos 1 jogador");
        }
        let todos = this._equipeA.concat(this._equipeB);
        for (let i = 0; i < todos.length; i++) {
            if (!todos[i].estaVivo()) {
                throw new BatalhaInvalidaError("todos os jogadores precisam estar vivos");
            }
            if (todos.indexOf(todos[i]) != i) {
                throw new BatalhaInvalidaError(`${todos[i].nome} não pode aparecer duas vezes nas equipes`);
            }
        }
    }

    protected jogarTurno(): ResultadoAcao[] {
        let acoes: ResultadoAcao[] = [];
        let primeira = this._equipeA;
        let segunda = this._equipeB;
        if (this.turno % 2 == 0) {
            primeira = this._equipeB;
            segunda = this._equipeA;
        }

        this.jogarEquipe(primeira, segunda, acoes);
        this.jogarEquipe(segunda, primeira, acoes);

        if (this.vivos(this._equipeA).length > 0 && this.vivos(this._equipeB).length > 0) {
            this.aplicarApoio(this._equipeA, acoes);
            this.aplicarApoio(this._equipeB, acoes);
        }
        return acoes;
    }

    protected definirVencedores(): Jogador[] {
        let vivosA = this.vivos(this._equipeA);
        let vivosB = this.vivos(this._equipeB);
        if (vivosB.length == 0) {
            return vivosA;
        }
        if (vivosA.length == 0) {
            return vivosB;
        }
        if (this.turno >= this.limiteTurnos) {
            let vidaA = this.somarVida(vivosA);
            let vidaB = this.somarVida(vivosB);
            if (vidaA > vidaB) {
                return vivosA;
            }
            if (vidaB > vidaA) {
                return vivosB;
            }
        }
        return [];
    }

    protected escolherAlvo(adversarios: Jogador[]): Jogador {
        let alvo = adversarios[0];
        for (let i = 1; i < adversarios.length; i++) {
            if (adversarios[i].forcaAtaque > alvo.forcaAtaque) {
                alvo = adversarios[i];
            }
        }
        return alvo;
    }

    private jogarEquipe(atacantes: Jogador[], adversarios: Jogador[], acoes: ResultadoAcao[]): void {
        for (let i = 0; i < atacantes.length; i++) {
            let acao = this.agir(atacantes[i], adversarios);
            if (acao != null) {
                acoes.push(acao);
            }
        }
    }

    private aplicarApoio(equipe: Jogador[], acoes: ResultadoAcao[]): void {
        let vivos = this.vivos(equipe);
        if (vivos.length == 0) {
            return;
        }
        let maisFerido = vivos[0];
        for (let i = 1; i < vivos.length; i++) {
            if (vivos[i].vida / vivos[i].vidaMaxima < maisFerido.vida / maisFerido.vidaMaxima) {
                maisFerido = vivos[i];
            }
        }
        let cura = maisFerido.recuperarVida(Math.round(maisFerido.vidaMaxima * 0.1));
        if (cura > 0) {
            acoes.push({
                idAtor: maisFerido.id,
                ator: maisFerido.nome,
                alvo: maisFerido.nome,
                tipo: "apoio",
                valor: cura,
                mensagem: `A equipe apoiou ${maisFerido.nome}: +${cura} de vida.`
            });
        }
    }

    private somarVida(jogadores: Jogador[]): number {
        let total = 0;
        for (let i = 0; i < jogadores.length; i++) {
            total += jogadores[i].vida;
        }
        return total;
    }
}
