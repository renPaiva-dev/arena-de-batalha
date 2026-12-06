export class Jogador {
    private _id: number;
    private _nome: string;
    private _vida: number;
    private _vidaMaxima: number;
    private _forcaAtaque: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number) {
        if (vida <= 0 || forcaAtaque <= 0) {
            throw new Error("Vida e força de ataque devem ser maiores que zero.");
        }
        this._id = id;
        this._nome = nome;
        this._vida = vida;
        this._vidaMaxima = vida;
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

    get vidaMaxima() {
        return this._vidaMaxima;
    }

    get forcaAtaque() {
        return this._forcaAtaque;
    }

    set nome(nome: string) {
        this._nome = nome;
    }

    atacar(adversario: Jogador): void {
        if (adversario.estaVivo() && this.estaVivo()) {
            adversario.receberDano(this.calcularDano(adversario));
        }
    }

    /** Dano que este personagem causa. Subclasses sobrescrevem para mudar o ataque. */
    protected calcularDano(_alvo: Jogador): number {
        return this._forcaAtaque;
    }

    /** Recebe dano e devolve quanto de vida foi realmente perdido. */
    receberDano(valor: number): number {
        if (valor <= 0 || !this.estaVivo()) {
            return 0;
        }
        const danoFinal = Math.min(Math.round(this.ajustarDanoRecebido(valor)), this._vida);
        this._vida -= danoFinal;
        return danoFinal;
    }

    /** Dano que realmente chega à vida. Subclasses sobrescrevem para reduzir ou anular. */
    protected ajustarDanoRecebido(valor: number): number {
        return valor;
    }

    estaVivo(): boolean {
        return this._vida > 0;
    }

    /** Recupera vida sem passar da vida máxima e devolve quanto foi recuperado. */
    recuperarVida(valor: number): number {
        if (valor <= 0 || !this.estaVivo()) {
            return 0;
        }
        const recuperado = Math.min(valor, this._vidaMaxima - this._vida);
        this._vida += recuperado;
        return recuperado;
    }
}
