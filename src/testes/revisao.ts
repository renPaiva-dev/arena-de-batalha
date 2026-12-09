import { Jogador } from "../modelos/Jogador.js";
import { Guerreiro } from "../modelos/Guerreiro.js";
import { Mago } from "../modelos/Mago.js";
import { Jogo } from "../Jogo.js";
import { JogadorDuplicadoError } from "../excecoes/ExcecoesDoJogo.js";

let jogo: Jogo = new Jogo();

// id, nome, vida, forca
let jogadorArthur: Jogador = new Guerreiro(1, "Arthur", 100, 15, 0)
let jogadorThor: Guerreiro = new Guerreiro(2, "Thor", 100, 20, 10)
let jogadorMerlin: Mago = new Mago(3, "Merlin", 100, 15, 20)

jogo.incluir(jogadorArthur)
jogo.incluir(jogadorThor)
jogo.incluir(jogadorMerlin)

jogadorArthur.atacar(jogadorThor);
jogadorThor.atacar(jogadorMerlin);
jogadorMerlin.atacar(jogadorArthur);
jogadorMerlin.atacar(jogadorArthur);
jogadorMerlin.atacar(jogadorArthur);
jogadorThor.atacar(jogadorArthur);
try {
    jogadorArthur.atacar(jogadorThor);
} catch (erro) {
    console.log((erro as Error).message);
}
console.log(jogo.contarJogadoresVivos())
console.log(jogo.listarJogadoresVivos())
jogadorMerlin.recuperarEnergia(30);
console.log(jogo.consultarMaisForte());
let jogadorInvalido: Jogador = new Guerreiro(2, "Invalido", 100, 15, 0)
try {
    jogo.incluir(jogadorInvalido);
} catch (erro) {
    if (erro instanceof JogadorDuplicadoError) {
        console.log(erro.message);
    } else {
        throw erro;
    }
}
