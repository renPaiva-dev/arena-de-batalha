import { Jogo } from "./Jogo.js";
import { ModoBatalha } from "./batalhas/ModoBatalha.js";
import { FabricaBatalhas } from "./ui/FabricaBatalhas.js";
import { FabricaPersonagens } from "./ui/FabricaPersonagens.js";
import { PainelCadastro } from "./ui/PainelCadastro.js";
import { PainelErro } from "./ui/PainelErro.js";
import { PainelModo } from "./ui/PainelModo.js";
import { PainelPersonagens } from "./ui/PainelPersonagens.js";

// main.ts só monta os painéis e liga os eventos. Nenhuma regra de batalha fica aqui.
const jogo: Jogo = new Jogo();
const painelErro: PainelErro = new PainelErro("alerta-erro");
const painelCadastro: PainelCadastro = new PainelCadastro("form-cadastro");
const painelPersonagens: PainelPersonagens = new PainelPersonagens("lista-personagens");
const painelModo: PainelModo = new PainelModo();

// O formulário não pede id, então a interface gera um sequencial.
let proximoId: number = 1;

// Batalha preparada, aguardando os turnos (Etapa 5).
let batalhaAtual: ModoBatalha | null = null;

function atualizarPersonagens(): void {
    let jogadores = jogo.listarJogadores();
    painelPersonagens.renderizar(jogadores);
    painelModo.atualizarJogadores(jogadores);
}

// Mudar a lista de combatentes invalida a batalha preparada.
function descartarBatalha(): void {
    batalhaAtual = null;
    painelModo.limparResumo();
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
        descartarBatalha();
        atualizarPersonagens();
    });
});

painelPersonagens.aoRemover((id: number) => {
    painelErro.executarSeguro(() => {
        if (!jogo.excluir(id)) {
            throw new Error(`Combatente ${id} não encontrado.`);
        }
        descartarBatalha();
        atualizarPersonagens();
    });
});

painelModo.aoPreparar(() => {
    painelErro.executarSeguro(() => {
        descartarBatalha();
        let config = painelModo.lerConfig();
        let batalha = FabricaBatalhas.criar(config);
        batalhaAtual = batalha;
        painelModo.mostrarResumo(batalha, config);
    });
});

atualizarPersonagens();