export class Jogador {
    private _id: number;
    private _nome: string;
    private _vida: number;
    private _forcaAtaque: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number) {
        if (vida < 0 || vida > 100 || forcaAtaque <= 0) {
            throw new Error("Todos os atributos devem possuir valores válidos");
        }
        this._id = id;
        this._nome = nome;
        this._vida = vida;
        this._forcaAtaque = forcaAtaque;
    }

    get id() {
        return this._id;
    }

    get nome() {
        return this._nome;
    }

    get vida() {
        return this._vida;
    }

    get forcaAtaque() {
        return this._forcaAtaque;
    }

    set nome(nome: string) {
        this._nome = nome;
    }

    atacar(adversario: Jogador): void {
        if (adversario.estaVivo() && this.estaVivo()) {
            adversario.receberDano(this.forcaAtaque);
        }
    }

    receberDano(valor: number): void {
        if (valor > 0 && this.estaVivo()) {
            this._vida = Math.max(this._vida - valor, 0);
        }
    }

    estaVivo(): boolean {
        return this._vida > 0;
    }

    recuperarVida(valor: number): void {
        if (valor > 0) {
            this._vida = Math.min(this._vida + valor, 100);
        }
    }
}
