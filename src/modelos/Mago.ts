import { Jogador } from "./Jogador.js";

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

    public atacar(adversario: Jogador): void {
        if (adversario.estaVivo() && this.estaVivo()) {
            super.atacar(adversario);
            if (this._mana >= 10) {
                super.atacar(adversario);
                this._mana -= 10;
            }
        }
    }

    public recuperarMana(valor: number): void {
        if (valor > 0) {
            this._mana = Math.min(this._mana + valor, 100);
        }
    }
}
