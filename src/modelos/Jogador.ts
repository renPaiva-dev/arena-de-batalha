import { ResultadoAcao } from "./ResultadoAcao.js";
import { AtributoExtra, MedidorExtra, Servo } from "./Detalhes.js";
import { JogadorDerrotadoError, EnergiaInsuficienteError, AtributoInvalidoError, AlvoInvalidoError, HabilidadeSemEfeitoError } from "../excecoes/ExcecoesDoJogo.js";

export abstract class Jogador {
    private _id: number;
    private _nome: string;
    private _vida: number;
    private _vidaMaxima: number;
    private _forcaAtaque: number;
    private _energia: number;
    private _energiaInicial: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number, energia: number = 100) {
        if (vida <= 0 || forcaAtaque <= 0) {
            throw new AtributoInvalidoError("Vida e força de ataque devem ser maiores que zero.");
        }
        if (energia < 0 || energia > 100) {
            throw new AtributoInvalidoError("A energia deve estar entre 0 e 100.");
        }
        this._id = id;
        this._nome = nome;
        this._vida = vida;
        this._vidaMaxima = vida;
        this._forcaAtaque = forcaAtaque;
        this._energia = energia;
        this._energiaInicial = energia;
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

    abstract nomeClasse(): string;

    abstract custoHabilidade(): number;

    abstract descreverHabilidade(): string;

    protected abstract executarHabilidade(alvos: Jogador[]): ResultadoAcao;

    // Como o recurso da habilidade se chama nesta classe (Mana, Essência...).
    nomeEnergia(): string {
        return "Energia";
    }

    // Atributos e medidores próprios da classe, além dos comuns a todo personagem.
    atributosExtras(): AtributoExtra[] {
        return [];
    }

    medidoresExtras(): MedidorExtra[] {
        return [];
    }

    // Criaturas invocadas pelo personagem. Só quem invoca sobrescreve.
    get servos(): Servo[] {
        return [];
    }

    atacar(adversario: Jogador): ResultadoAcao {
        this.verificarSePodeAgir();
        if (!adversario.estaVivo()) {
            throw new JogadorDerrotadoError(adversario.nome, "ser atacado");
        }
        let dano = adversario.receberDano(this.calcularDano(adversario));
        return this.criarResultado(adversario.nome, "ataque", dano,
            `${this.nome} atacou ${adversario.nome} e causou ${dano} de dano.`);
    }

    usarHabilidade(alvos: Jogador[]): ResultadoAcao {
        this.verificarSePodeAgir();
        let alvosValidos: Jogador[] = [];
        for (let i = 0; i < alvos.length; i++) {
            if (alvos[i].estaVivo() && alvos[i] != this) {
                alvosValidos.push(alvos[i]);
            }
        }
        if (alvosValidos.length == 0) {
            throw new AlvoInvalidoError(this.nome);
        }
        if (!this.habilidadeTeriaEfeito()) {
            throw new HabilidadeSemEfeitoError(this.nome);
        }
        this.gastarEnergia(this.custoHabilidade());
        return this.executarHabilidade(alvosValidos);
    }

    podeUsarHabilidade(): boolean {
        return this.estaVivo() && this._energia >= this.custoHabilidade() && this.habilidadeTeriaEfeito();
    }

    // Condição própria da classe para a habilidade fazer alguma coisa. Vale tanto para
    // a IA (podeUsarHabilidade) quanto para quem chama usarHabilidade direto.
    protected habilidadeTeriaEfeito(): boolean {
        return true;
    }

    protected calcularDano(alvo: Jogador): number {
        return this._forcaAtaque;
    }

    receberDano(valor: number): number {
        if (valor <= 0 || !this.estaVivo()) {
            return 0;
        }
        let danoFinal = Math.round(this.ajustarDanoRecebido(valor));
        if (danoFinal > this._vida) {
            danoFinal = this._vida;
        }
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
        let recuperado = valor;
        if (this._vida + recuperado > this._vidaMaxima) {
            recuperado = this._vidaMaxima - this._vida;
        }
        this._vida += recuperado;
        return recuperado;
    }

    recuperarEnergia(valor: number): number {
        if (valor <= 0 || !this.estaVivo()) {
            return 0;
        }
        let recuperado = valor;
        if (this._energia + recuperado > 100) {
            recuperado = 100 - this._energia;
        }
        this._energia += recuperado;
        return recuperado;
    }

    // Volta ao estado do cadastro: vida máxima e energia inicial.
    // Subclasses com estado próprio sobrescrevem e chamam super.restaurar().
    restaurar(): void {
        this._vida = this._vidaMaxima;
        this._energia = this._energiaInicial;
    }

    protected gastarEnergia(custo: number): void {
        if (this._energia < custo) {
            throw new EnergiaInsuficienteError(this.nome, custo, this._energia);
        }
        this._energia -= custo;
    }

    protected verificarSePodeAgir(): void {
        if (!this.estaVivo()) {
            throw new JogadorDerrotadoError(this.nome);
        }
    }

    protected criarResultado(alvo: string, tipo: string, valor: number, mensagem: string): ResultadoAcao {
        return { idAtor: this.id, ator: this.nome, alvo: alvo, tipo: tipo, valor: valor, mensagem: mensagem };
    }
}
