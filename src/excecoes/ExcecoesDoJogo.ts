import { JogoError } from "./JogoError.js";

export class JogadorDuplicadoError extends JogoError {
    constructor(nome: string, id: number) {
        super(`Já existe um jogador com o id ${id} (${nome}).`);
    }
}

export class JogadorNaoEncontradoError extends JogoError {
    constructor(id: number) {
        super(`Jogador com id ${id} não foi encontrado.`);
    }
}

export class JogadorDerrotadoError extends JogoError {
    constructor(nome: string, restricao: string = "agir") {
        super(`${nome} foi derrotado e não pode ${restricao}.`);
    }
}

export class EnergiaInsuficienteError extends JogoError {
    constructor(nome: string, necessaria: number, atual: number) {
        super(`${nome} não tem energia suficiente (precisa de ${necessaria}, tem ${atual}).`);
    }
}

export class BatalhaInvalidaError extends JogoError {
    constructor(motivo: string) {
        super(`Batalha inválida: ${motivo}`);
    }
}

export class AtributoInvalidoError extends JogoError {
    constructor(mensagem: string) {
        super(mensagem);
    }
}

export class HabilidadeSemEfeitoError extends JogoError {
    constructor(nome: string) {
        super(`${nome} não pode usar a habilidade agora: ela não teria efeito.`);
    }
}

export class AlvoInvalidoError extends JogoError {
    constructor(nome: string) {
        super(`${nome} não tem alvos válidos para a habilidade.`);
    }
}
