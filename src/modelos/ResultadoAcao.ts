// ator e alvo são textos para exibição; quem agiu é identificado pelo idAtor,
// porque o Jogo só garante que o id é único (dois combatentes podem ter o mesmo nome).
export interface ResultadoAcao {
    idAtor: number;
    ator: string;
    alvo: string;
    tipo: string;
    valor: number;
    mensagem: string;
}
