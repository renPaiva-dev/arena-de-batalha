import { Jogo } from "./Jogo.js";
import { FabricaPersonagens } from "./ui/FabricaPersonagens.js";
import { PainelCadastro } from "./ui/PainelCadastro.js";
import { PainelErro } from "./ui/PainelErro.js";
import { PainelPersonagens } from "./ui/PainelPersonagens.js";

// main.ts só monta os painéis e liga os eventos. Nenhuma regra de batalha fica aqui.
const jogo: Jogo = new Jogo();
const painelErro: PainelErro = new PainelErro("alerta-erro");
const painelCadastro: PainelCadastro = new PainelCadastro("form-cadastro");
const painelPersonagens: PainelPersonagens = new PainelPersonagens("lista-personagens");

// O formulário não pede id, então a interface gera um sequencial.
let proximoId: number = 1;

function atualizarPersonagens(): void {
    painelPersonagens.renderizar(jogo.listarJogadores());
}

painelCadastro.aoEnviar(() => {
    painelErro.executarSeguro(() => {
        let ficha = painelCadastro.lerFicha();
        let jogador = FabricaPersonagens.criar(ficha, proximoId);
        if (!jogo.incluir(jogador)) {
            throw new Error(`Já existe um combatente com o id ${jogador.id}.`);
        }
        proximoId++;
        painelCadastro.limpar();
        atualizarPersonagens();
    });
});

painelPersonagens.aoRemover((id: number) => {
    painelErro.executarSeguro(() => {
        if (!jogo.excluir(id)) {
            throw new Error(`Combatente ${id} não encontrado.`);
        }
        atualizarPersonagens();
    });
});

atualizarPersonagens();