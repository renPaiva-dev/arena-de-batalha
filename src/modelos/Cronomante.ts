import { Jogador } from "./Jogador.js";
import { ResultadoAcao } from "./ResultadoAcao.js";
import { AtributoExtra } from "./Detalhes.js";

export class Cronomante extends Jogador {
    private _historicoVida: number[] = [];

    constructor(id: number, nome: string, vida: number, forcaAtaque: number) {
        super(id, nome, vida, forcaAtaque);
    }

    get historicoVida(): number[] {
        return this._historicoVida.slice();
    }

    nomeClasse(): string {
        return "Cronomante";
    }

    atributosExtras(): AtributoExtra[] {
        let historico = this._historicoVida.length == 0 ? "nenhuma" : this._historicoVida.join(", ");
        return [{ rotulo: "Vida antes dos últimos golpes", valor: historico }];
    }

    custoHabilidade(): number {
        return 40;
    }

    descreverHabilidade(): string {
        return "Rebobinar: volta a vida para como estava 2 golpes atrás. "
            + "75% da vida recuperada também atinge o alvo como dano.";
    }

    // Só há o que rebobinar se a vida de 2 golpes atrás for maior que a atual.
    protected habilidadeTeriaEfeito(): boolean {
        return this._historicoVida.length > 0 && this._historicoVida[0] > this.vida;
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
        let recuperado = this.recuperarVida(this._historicoVida[0] - this.vida);
        this._historicoVida = [];
        let dano = alvo.receberDano(Math.round(recuperado * 0.75));
        return this.criarResultado(alvo.nome, "habilidade", dano,
            `${this.nome} usou Rebobinar, recuperou ${recuperado} de vida e o tempo roubado causou ${dano} de dano em ${alvo.nome}.`);
    }
}
