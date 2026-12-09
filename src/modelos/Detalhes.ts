// Dados que cada personagem expõe para quem quiser exibi-lo (a interface, por exemplo).
// São só valores: nenhuma classe do jogo conhece o DOM.

export interface AtributoExtra {
    rotulo: string;
    valor: string;
}

export interface MedidorExtra {
    chave: string;
    rotulo: string;
    atual: number;
    maximo: number;
}

export interface Servo {
    nome: string;
    vida: number;
    vidaMaxima: number;
}
