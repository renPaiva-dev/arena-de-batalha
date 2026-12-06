export type TipoAcao = "ataque" | "habilidade" | "descanso";

export interface ResultadoAcao {
    ator: string;
    alvo: string;
    tipo: TipoAcao;
    valor: number;
    mensagem: string;
}
