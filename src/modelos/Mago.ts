import { Jogador } from "./Jogador.js";

export class Mago extends Jogador {
    private _mana: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number, mana: number) {
        if(vida < 0 || vida > 100 || forcaAtaque <= 0 || mana < 0 || mana > 100) {
            throw new Error("Todos os atributos devem possuir valores válidos")
        }
        super(id, nome, vida, forcaAtaque)
        this._mana = mana;

    }

    get mana() {
        return this._mana;
    }

    public atacar(adversario: Jogador): void {
        if(adversario.estaVivo() == true && this.estaVivo() == true) {
            super.atacar(adversario);
            if(this._mana >= 10) {
                super.atacar(adversario);
                this._mana -= 10;
            }
        }

    }
    public recuperarMana(valor: number): void {
        let manaTemp: number = this._mana + valor;

        if( manaTemp <= 100 && valor > 0) {
            this._mana = manaTemp;
        } else if(valor > 0) {
            this._mana = 100;
        }
    }
}
