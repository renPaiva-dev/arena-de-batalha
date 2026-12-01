import { Jogador } from "./Jogador.js";

export class Guerreiro extends Jogador {
    private _bonusAtaque: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number, bonusAtaque: number) {
        if(vida < 0 || vida > 100 || forcaAtaque <= 0 || bonusAtaque < 0) {
            throw new Error("Todos os atributos devem possuir valores válidos")
        }
        super(id, nome, vida, forcaAtaque)
        this._bonusAtaque = bonusAtaque;

    }

    get bonusAtaque() {
        return this._bonusAtaque;
    }

    set bonusAtaque(bonusAtaque: number) {
        if(bonusAtaque >= 0) {
            this._bonusAtaque = bonusAtaque;
        }
    }

    public atacar(adversario: Jogador): void {
        if(adversario.estaVivo() == true && this.estaVivo() == true) {
            super.atacar(adversario);
            adversario.receberDano(this.bonusAtaque)
        }
    }


}
