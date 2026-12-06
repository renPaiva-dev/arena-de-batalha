import { Jogador } from "./Jogador.js";

export class Guerreiro extends Jogador {
    private _bonusAtaque: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number, bonusAtaque: number) {
        super(id, nome, vida, forcaAtaque);
        if (bonusAtaque < 0) {
            throw new Error("O bônus de ataque não pode ser negativo.");
        }
        this._bonusAtaque = bonusAtaque;
    }

    get bonusAtaque() {
        return this._bonusAtaque;
    }

    set bonusAtaque(bonusAtaque: number) {
        if (bonusAtaque >= 0) {
            this._bonusAtaque = bonusAtaque;
        }
    }

    public atacar(adversario: Jogador): void {
        if (adversario.estaVivo() && this.estaVivo()) {
            super.atacar(adversario);
            adversario.receberDano(this.bonusAtaque);
        }
    }
}
