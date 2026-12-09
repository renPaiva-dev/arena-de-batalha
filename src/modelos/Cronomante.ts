import { Jogador } from "./Jogador.js";
import { ResultadoAcao } from "./ResultadoAcao.js";

export class Cronomante extends Jogador {
    private _historicoVida: number[] = [];

    constructor(id: number, nome: string, vida: number, forcaAtaque: number) {
        super(id, nome, vida, forcaAtaque);
    }

    get historicoVida(): number[] {
        return this._historicoVida.slice();
    }

    custoHabilidade(): number {
        return 40;
    }

    descreverHabilidade(): string {
        return "Rebobinar: volta a vida para como estava 2 golpes atrás. "
            + "75% da vida recuperada também atinge o alvo como dano.";
    }

    podeUsarHabilidade(): boolean {
        return super.podeUsarHabilidade() && this._historicoVida.length > 0
            && this._historicoVida[0] > this.vida;
    }

    receberDano(valor: number): number {
        let vidaAntes = this.vida;
        let dano = super.receberDano(valor);
        if (dano > 0) {
            this._historicoVida.push(vidaAntes);
            if (this._historicoVida.length > 2) {
                this._historicoVida.shift();
            }
        }
        return dano;
    }

    restaurar(): void {
        super.restaurar();
        this._historicoVida = [];
    }

    protected executarHabilidade(alvos: Jogador[]): ResultadoAcao {
        let alvo = alvos[0];
        let recuperado = 0;
        if (this._historicoVida.length > 0) {
            let vidaPassada = this._historicoVida[0];
            if (vidaPassada > this.vida) {
                recuperado = this.recuperarVida(vidaPassada - this.vida);
            }
            this._historicoVida = [];
        }
        let dano = alvo.receberDano(Math.round(recuperado * 0.75));
        return this.criarResultado(alvo.nome, "habilidade", dano,
            `${this.nome} usou Rebobinar, recuperou ${recuperado} de vida e o tempo roubado causou ${dano} de dano em ${alvo.nome}.`);
    }
}
