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
        return this._servos.map(servo => ({ ...servo }));
    }

    custoHabilidade(): number {
        return 40;
    }

    descreverHabilidade(): string {
        return "Erga-se: invoca até 2 servos que fortalecem o dano ou drena vida de um servo para se curar.";
    }

    protected executarHabilidade(alvos: Jogador[]): ResultadoAcao {
        const servosVivos = this._servos.filter(s => s.vida > 0);

        if (servosVivos.length < 2) {
            const novoServo: Servo = {
                nome: `Esqueleto ${this._proximoServo}`,
                vida: 30,
                vidaMaxima: 30
            };
            this._proximoServo++;
            this._servos.push(novoServo);

            return this.criarResultado(
                this.nome,
                "habilidade",
                novoServo.vida,
                `${this.nome} invocou ${novoServo.nome}.`
            );
        }

        const alvoDreno = servosVivos[0];
        const drenado = Math.min(15, alvoDreno.vida);
        alvoDreno.vida -= drenado;
        const curado = this.recuperarVida(drenado);

        return this.criarResultado(
            this.nome,
            "habilidade",
            curado,
            `${this.nome} drenou ${drenado} de vida de ${alvoDreno.nome} e recuperou ${curado} de vida.`
        );
    }

    protected calcularDano(alvo: Jogador): number {
        const danoBase = super.calcularDano(alvo);
        const servosVivos = this._servos.filter(s => s.vida > 0).length;
        return danoBase + servosVivos * 10;
    }
}
