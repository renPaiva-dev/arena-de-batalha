import { Jogo } from "./Jogo.js";
import { ModoBatalha } from "./batalhas/ModoBatalha.js";
import { FabricaBatalhas, ConfigBatalha } from "./ui/FabricaBatalhas.js";
import { FabricaPersonagens } from "./ui/FabricaPersonagens.js";
import { ControleBatalha } from "./ui/ControleBatalha.js";
import { PainelArena } from "./ui/PainelArena.js";
import { PainelLog } from "./ui/PainelLog.js";
import { PainelResultado } from "./ui/PainelResultado.js";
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
const painelArena: PainelArena = new PainelArena();

// Substitua pelos IDs reais do seu index.html para o log e o painel de resultado.
const painelLog: PainelLog = new PainelLog("log-batalha");
const painelResultado: PainelResultado = new PainelResultado();

const controleBatalha: ControleBatalha = new ControleBatalha(
    jogo,
    painelErro,
    painelArena,
    painelLog,
    painelPersonagens,
    painelResultado
);

// O formulário não pede id, então a interface gera um sequencial.
let proximoId: number = 1;

// Batalha e configuração atuais (usadas para descartar ou recriar a batalha).
let batalhaAtual: ModoBatalha | null = null;
let ultimaConfig: ConfigBatalha | null = null;

function atualizarPersonagens(): void {
    let jogadores = jogo.listarJogadores();
    painelPersonagens.renderizar(jogadores);
    painelModo.atualizarJogadores(jogadores);
}

// Mudar a lista de combatentes invalida a batalha preparada.
function descartarBatalha(): void {
    batalhaAtual = null;
    ultimaConfig = null;
    painelModo.limparResumo();
    controleBatalha.descartar();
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
        ultimaConfig = config;
        painelModo.mostrarResumo(batalha, config);
        controleBatalha.definir(batalha);
    });
});

painelArena.aoProximoTurno(() => controleBatalha.proximoTurno());
painelArena.aoExecutar(() => controleBatalha.alternarExecucao());
painelArena.aoPular(() => controleBatalha.pular());
painelArena.aoReiniciar(() => {
    painelErro.executarSeguro(() => {
        if (ultimaConfig == null) {
            throw new Error("Prepare uma batalha antes de reiniciar.");
        }
        let novaBatalha = FabricaBatalhas.criar(ultimaConfig);
        batalhaAtual = novaBatalha;
        painelModo.mostrarResumo(novaBatalha, ultimaConfig);
        controleBatalha.definir(novaBatalha);
    });
});

atualizarPersonagens();