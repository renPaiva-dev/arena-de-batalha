import { Jogador } from "./Jogador.js";
import { ResultadoAcao } from "./ResultadoAcao.js";
import { AtributoExtra, Servo } from "./Detalhes.js";

export class Necromante extends Jogador {
    private static readonly MAX_SERVOS = 2;
    private _servos: Servo[] = [];
    private _proximoServo: number = 1;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number, energia: number = 100) {
        super(id, nome, vida, forcaAtaque, energia);
    }

    get servos(): Servo[] {
        let copia: Servo[] = [];
        for (let i = 0; i < this._servos.length; i++) {
            let servo = this._servos[i];
            copia.push({ nome: servo.nome, vida: servo.vida, vidaMaxima: servo.vidaMaxima });
        }
        return copia;
    }

    nomeClasse(): string {
        return "Necromante";
    }

    nomeEnergia(): string {
        return "Essência";
    }

    atributosExtras(): AtributoExtra[] {
        return [{ rotulo: "Servos vivos", valor: `${this.servosVivos().length} de ${Necromante.MAX_SERVOS}` }];
    }

    // Com todos os servos vivos e a vida cheia não há o que invocar nem o que curar:
    // o dreno gastaria essência e vida do servo para recuperar 0.
    protected habilidadeTeriaEfeito(): boolean {
        return this.servosVivos().length < Necromante.MAX_SERVOS || this.vida < this.vidaMaxima;
    }

    custoHabilidade(): number {
        return 30;
    }

    descreverHabilidade(): string {
        return "Erga-se: invoca um servo e ataca (até 2 servos vivos), ou drena 15 de vida de um servo para se curar. "
            + "Cada servo vivo soma 5 ao dano, e o primeiro servo absorve metade do dano recebido.";
    }

    restaurar(): void {
        super.restaurar();
        this._servos = [];
        this._proximoServo = 1;
    }

    protected executarHabilidade(alvos: Jogador[]): ResultadoAcao {
        let servosVivos = this.servosVivos();
        if (servosVivos.length < Necromante.MAX_SERVOS && (servosVivos.length == 0 || this.vida == this.vidaMaxima)) {
            return this.invocarServo(alvos[0]);
        }
        return this.drenarServo(servosVivos[0]);
    }

    protected calcularDano(alvo: Jogador): number {
        return super.calcularDano(alvo) + this.servosVivos().length * 5;
    }

    protected ajustarDanoRecebido(valor: number): number {
        let dano = super.ajustarDanoRecebido(valor);
        let servosVivos = this.servosVivos();
        if (servosVivos.length == 0) {
            return dano;
        }
        let servo = servosVivos[0];
        let absorvido = Math.round(dano * 0.5);
        if (absorvido > servo.vida) {
            absorvido = servo.vida;
        }
        servo.vida -= absorvido;
        return dano - absorvido;
    }

    private servosVivos(): Servo[] {
        let vivos: Servo[] = [];
        for (let i = 0; i < this._servos.length; i++) {
            if (this._servos[i].vida > 0) {
                vivos.push(this._servos[i]);
            }
        }
        return vivos;
    }

    private invocarServo(alvo: Jogador): ResultadoAcao {
        let vidaServo = 30;
        let servo: Servo = { nome: `Esqueleto ${this._proximoServo}`, vida: vidaServo, vidaMaxima: vidaServo };
        this._proximoServo++;
        this._servos.push(servo);
        let ataque = this.atacar(alvo);
        return this.criarResultado(ataque.alvo, "habilidade", ataque.valor,
            `${this.nome} invocou ${servo.nome} e causou ${ataque.valor} de dano em ${ataque.alvo}.`);
    }

    private drenarServo(servo: Servo): ResultadoAcao {
        let drenado = 15;
        if (servo.vida < drenado) {
            drenado = servo.vida;
        }
        servo.vida -= drenado;
        let curado = this.recuperarVida(drenado);
        return this.criarResultado(this.nome, "habilidade", curado,
            `${this.nome} drenou ${drenado} de vida de ${servo.nome} e recuperou ${curado} de vida.`);
    }
}
