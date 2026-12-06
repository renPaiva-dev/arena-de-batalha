export type TipoAcao = "ataque" | "habilidade" | "descanso";

/**
 * Registro de uma ação feita durante a batalha.
 * As regras do jogo devolvem este objeto; a interface só lê e exibe.
 */
export interface ResultadoAcao {
    ator: string;
    alvo: string;
    tipo: TipoAcao;
    valor: number;
    mensagem: string;
}
