import { Jogador } from "./Jogador.js";
import { ResultadoAcao } from "./ResultadoAcao.js";

export interface Servo {
    nome: string;
    vida: number;
    vidaMaxima: number;
}

export class Necromante extends Jogador {
    private _servos: Servo[] = [];
    
    constructor(id: number, nome: string, vida: number, forcaAtaque: number, energia: number) {
        super(id, nome, vida, forcaAtaque, energia);
    }

    get servos(): Servo[] {
        return this._servos.map(servo => ({ ...servo }));
    }

    custoHabilidade(): number {
        return 40;
    }

    descreverHabilidade(): string {
        return "Erga-se: invoca um servo para lutar e recupera combatentes. Invocando no máximo 2 servos. " + "Recupera a vida drenando do seu servo."
    }

    protected executarHabilidade(alvos: Jogador[]): ResultadoAcao {
        if (this._servos.filter(s => s.vida > 0).length < 2) {
            const novoServo: Servo = {
                nome: `Esqueleto ${this._servos.length + 1}`,
                vida: 30,
                vidaMaxima: 30
            };
            this._servos.push(novoServo);

            return this.criarResultado(
                this.nome,
                "habilidade",
                1,
                `${this.nome} invocou ${novoServo.nome}`
            );
        }

        const servoVivo = this._servos.find(s => s.vida > 0);
        if (servoVivo) {
            const drenado = Math.min(15, servoVivo.vida);
            servoVivo.vida -= drenado;
            const curado = this.recuperarVida(drenado);

            return this.criarResultado(
                this.nome,
                "habilidade",
                curado,
                `${this.nome} drenou ${drenado} de vida de ${servoVivo.nome} e recuperou ${curado} de vida.`
            );
        }

        return this.criarResultado(
            this.nome,
            "habilidade",
            0,
            `${this.nome} tentou usar sua habilidade, mas não tem servos vivos para drenar.`
        )
    }

    protected calcularDano(alvo: Jogador): number {
        const danoBase = super.calcularDano(alvo);
        const servosVivos = this._servos.filter(s => s.vida > 0).length;
        const bonusServos = servosVivos * 10;

        return danoBase + bonusServos;
    }

}
