import { Jogador } from "../modelos/Jogador.js";
import { ResultadoAcao } from "../modelos/ResultadoAcao.js";
import { ModoBatalha, PapelNaBatalha } from "./ModoBatalha.js";
import { BatalhaInvalidaError } from "../excecoes/ExcecoesDoJogo.js";

export class Coroa extends ModoBatalha {
    private _participantes: Jogador[];
    private _portador: Jogador | null = null;

    constructor(participantes: Jogador[], limiteTurnos: number = 30) {
        super("A Coroa", limiteTurnos);
        this._participantes = participantes.slice();
    }

    get participantes(): Jogador[] {
        return this._participantes.slice();
    }

    get portador() {
        return this._portador;
    }

    descreverEstado(): string {
        let portador = this._portador == null
            ? "A coroa ainda não tem portador."
            : `Portador da coroa: ${this._portador.nome}.`;
        return `${super.descreverEstado()} ${portador}`;
    }

    papelDe(jogador: Jogador): PapelNaBatalha | null {
        if (jogador === this._portador && jogador.estaVivo()) {
            return { chave: "coroa", rotulo: "Portador da coroa" };
        }
        return null;
    }

    protected validar(): void {
        if (this._participantes.length < 3) {
            throw new BatalhaInvalidaError("a Coroa precisa de pelo menos 3 participantes");
        }
        for (let i = 0; i < this._participantes.length; i++) {
            if (!this._participantes[i].estaVivo()) {
                throw new BatalhaInvalidaError("todos os participantes precisam estar vivos");
            }
            if (this._participantes.indexOf(this._participantes[i]) != i) {
                throw new BatalhaInvalidaError("um participante não pode aparecer duas vezes");
            }
        }
    }

    protected jogarTurno(): ResultadoAcao[] {
        let acoes: ResultadoAcao[] = [];
        for (let i = 0; i < this._participantes.length; i++) {
            let ator = this._participantes[i];
            let adversarios = this.adversariosDe(ator);
            if (!ator.estaVivo() || adversarios.length == 0) {
                continue;
            }
            let vivosAntes = this.vivos(this._participantes);
            let alvo = this.escolherAlvo(adversarios);
            let vidaAlvoAntes = alvo.vida;
            let acao = this.agir(ator, adversarios);
            if (acao == null) {
                continue;
            }
            acoes.push(acao);

            // O bônus vem do dano que o alvo sofreu de fato, e não do valor da ação:
            // uma cura (dreno do Necromante) não vira dano, e uma Explosão Arcana
            // não soma no alvo o dano causado nos outros.
            let danoNoAlvo = vidaAlvoAntes - alvo.vida;
            if (ator == this._portador && alvo.estaVivo() && danoNoAlvo > 0) {
                let bonus = alvo.receberDano(Math.round(danoNoAlvo * 0.5));
                acoes.push({
                    idAtor: ator.id,
                    ator: ator.nome,
                    alvo: alvo.nome,
                    tipo: "coroa",
                    valor: bonus,
                    mensagem: `A coroa fortaleceu o golpe de ${ator.nome}: +${bonus} de dano em ${alvo.nome}.`
                });
            }

            let resultadoCoroa = this.passarCoroa(ator, vivosAntes);
            if (resultadoCoroa != null) {
                acoes.push(resultadoCoroa);
            }
        }
        return acoes;
    }

    protected definirVencedores(): Jogador[] {
        let vivos = this.vivos(this._participantes);
        if (vivos.length <= 1) {
            return vivos;
        }
        if (this.turno >= this.limiteTurnos && this._portador != null && this._portador.estaVivo()) {
            return [this._portador];
        }
        return [];
    }

    protected escolherAlvo(adversarios: Jogador[]): Jogador {
        if (this._portador != null && adversarios.indexOf(this._portador) != -1) {
            return this._portador;
        }
        return super.escolherAlvo(adversarios);
    }

    private adversariosDe(ator: Jogador): Jogador[] {
        let adversarios: Jogador[] = [];
        for (let i = 0; i < this._participantes.length; i++) {
            if (this._participantes[i] != ator && this._participantes[i].estaVivo()) {
                adversarios.push(this._participantes[i]);
            }
        }
        return adversarios;
    }

    private passarCoroa(ator: Jogador, vivosAntes: Jogador[]): ResultadoAcao | null {
        for (let i = 0; i < vivosAntes.length; i++) {
            let derrotado = vivosAntes[i];
            if (derrotado.estaVivo()) {
                continue;
            }
            if (this._portador == null || this._portador == derrotado) {
                let mensagem = `${ator.nome} derrotou ${derrotado.nome} e conquistou a coroa!`;
                if (this._portador == derrotado) {
                    mensagem = `${ator.nome} derrotou o portador ${derrotado.nome} e tomou a coroa!`;
                }
                this._portador = ator;
                let cura = ator.recuperarVida(Math.round(ator.vidaMaxima * 0.4));
                mensagem += ` A coroa revigorou ${ator.nome} em ${cura} de vida.`;
                return { idAtor: ator.id, ator: ator.nome, alvo: derrotado.nome, tipo: "coroa", valor: cura, mensagem: mensagem };
            }
        }
        return null;
    }
}
