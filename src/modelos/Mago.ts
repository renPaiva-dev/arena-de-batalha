import { Jogador } from "./Jogador.js";
import { ResultadoAcao } from "./ResultadoAcao.js";

export class Mago extends Jogador {
    private _mana: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number, mana: number) {
        super(id, nome, vida, forcaAtaque);
        if (mana < 0 || mana > 100) {
            throw new Error("A mana deve estar entre 0 e 100.");
        }
        this._mana = mana;
    }

    get mana() {
        return this._mana;
    }

    public atacar(adversario: Jogador): ResultadoAcao {
        const resultado = super.atacar(adversario);
        if (this._mana >= 10 && adversario.estaVivo()) {
            const segundo = super.atacar(adversario);
            this._mana -= 10;
            resultado.valor += segundo.valor;
            resultado.mensagem = `${this.nome} atacou ${adversario.nome} duas vezes e causou ${resultado.valor} de dano.`;
        }
        return resultado;
    }

    public recuperarMana(valor: number): void {
        if (valor > 0) {
            this._mana = Math.min(this._mana + valor, 100);
        }
    }
}
