import { ResultadoAcao, TipoAcao } from "./ResultadoAcao.js";

export abstract class Jogador {
    static readonly ENERGIA_MAXIMA = 100;

    private _id: number;
    private _nome: string;
    private _vida: number;
    private _vidaMaxima: number;
    private _forcaAtaque: number;
    private _energia: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number,
                energia: number = Jogador.ENERGIA_MAXIMA) {
        if (vida <= 0 || forcaAtaque <= 0) {
            throw new Error("Vida e força de ataque devem ser maiores que zero.");
        }
        if (energia < 0 || energia > Jogador.ENERGIA_MAXIMA) {
            throw new Error(`A energia deve estar entre 0 e ${Jogador.ENERGIA_MAXIMA}.`);
        }
        this._id = id;
        this._nome = nome;
        this._vida = vida;
        this._vidaMaxima = vida;
        this._forcaAtaque = forcaAtaque;
        this._energia = energia;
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

    get energia() {
        return this._energia;
    }

    set nome(nome: string) {
        this._nome = nome;
    }

    abstract get custoHabilidade(): number;

    abstract descreverHabilidade(): string;

    protected abstract executarHabilidade(alvos: Jogador[]): ResultadoAcao;

    atacar(adversario: Jogador): ResultadoAcao {
        this.verificarSePodeAgir();
        if (!adversario.estaVivo()) {
            throw new Error(`${adversario.nome} já foi derrotado e não pode ser atacado.`);
        }
        const dano = adversario.receberDano(this.calcularDano(adversario));
        return this.criarResultado(adversario.nome, "ataque", dano,
            `${this.nome} atacou ${adversario.nome} e causou ${dano} de dano.`);
    }

    usarHabilidade(alvos: Jogador[]): ResultadoAcao {
        this.verificarSePodeAgir();
        const alvosValidos = alvos.filter(alvo => alvo.estaVivo() && alvo !== this);
        if (alvosValidos.length == 0) {
            throw new Error(`${this.nome} não tem alvos válidos para a habilidade.`);
        }
        this.gastarEnergia(this.custoHabilidade);
        return this.executarHabilidade(alvosValidos);
    }

    podeUsarHabilidade(): boolean {
        return this.estaVivo() && this._energia >= this.custoHabilidade;
    }

    protected calcularDano(_alvo: Jogador): number {
        return this._forcaAtaque;
    }

    receberDano(valor: number): number {
        if (valor <= 0 || !this.estaVivo()) {
            return 0;
        }
        const danoFinal = Math.min(Math.round(this.ajustarDanoRecebido(valor)), this._vida);
        this._vida -= danoFinal;
        return danoFinal;
    }

    protected ajustarDanoRecebido(valor: number): number {
        return valor;
    }

    estaVivo(): boolean {
        return this._vida > 0;
    }

    recuperarVida(valor: number): number {
        if (valor <= 0 || !this.estaVivo()) {
            return 0;
        }
        const recuperado = Math.min(valor, this._vidaMaxima - this._vida);
        this._vida += recuperado;
        return recuperado;
    }

    recuperarEnergia(valor: number): number {
        if (valor <= 0 || !this.estaVivo()) {
            return 0;
        }
        const recuperado = Math.min(valor, Jogador.ENERGIA_MAXIMA - this._energia);
        this._energia += recuperado;
        return recuperado;
    }

    protected gastarEnergia(custo: number): void {
        if (this._energia < custo) {
            throw new Error(`${this.nome} precisa de ${custo} de energia, mas tem ${this._energia}.`);
        }
        this._energia -= custo;
    }

    protected verificarSePodeAgir(): void {
        if (!this.estaVivo()) {
            throw new Error(`${this.nome} foi derrotado e não pode agir.`);
        }
    }

    protected criarResultado(alvo: string, tipo: TipoAcao, valor: number, mensagem: string): ResultadoAcao {
        return { ator: this.nome, alvo, tipo, valor, mensagem };
    }
}
