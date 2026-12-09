import { Jogador } from "./Jogador.js";
import { ResultadoAcao } from "./ResultadoAcao.js";

export interface Servo {
    nome: string;
    vida: number;
    vidaMaxima: number;
}

export class Necromante extends Jogador {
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

    custoHabilidade(): number {
        return 40;
    }

    descreverHabilidade(): string {
        return "Erga-se: invoca até 2 servos que fortalecem o dano ou drena vida de um servo para se curar.";
    }

    protected executarHabilidade(alvos: Jogador[]): ResultadoAcao {
        let servosVivos = this.servosVivos();
        if (servosVivos.length < 2 && (servosVivos.length == 0 || this.vida == this.vidaMaxima)) {
            return this.invocarServo();
        }
        return this.drenarServo(servosVivos[0]);
    }

    protected calcularDano(alvo: Jogador): number {
        return super.calcularDano(alvo) + this.servosVivos().length * 10;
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

    private invocarServo(): ResultadoAcao {
        let servo: Servo = { nome: `Esqueleto ${this._proximoServo}`, vida: 30, vidaMaxima: 30 };
        this._proximoServo++;
        this._servos.push(servo);
        return this.criarResultado(this.nome, "habilidade", servo.vida, `${this.nome} invocou ${servo.nome}.`);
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
