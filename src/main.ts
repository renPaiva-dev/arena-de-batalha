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

const jogo: Jogo = new Jogo();
const painelErro: PainelErro = new PainelErro("alerta-erro");
const painelCadastro: PainelCadastro = new PainelCadastro("form-cadastro");
const painelPersonagens: PainelPersonagens = new PainelPersonagens("lista-personagens");
const painelModo: PainelModo = new PainelModo();
const painelArena: PainelArena = new PainelArena();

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

let proximoId: number = 1;

let batalhaAtual: ModoBatalha | null = null;
let ultimaConfig: ConfigBatalha | null = null;

function atualizarPersonagens(): void {
    let jogadores = jogo.listarJogadores();
    painelPersonagens.renderizar(jogadores);
    painelModo.atualizarJogadores(jogadores);
}

function descartarBatalha(): void {
    batalhaAtual = null;
    ultimaConfig = null;
    painelModo.limparResumo();
    controleBatalha.descartar();
}

painelCadastro.aoEnviar(() => {
    painelErro.executarSeguro(() => {
        let ficha = painelCadastro.lerFicha();
        let id = painelCadastro.lerId() ?? proximoId;
        let jogador = FabricaPersonagens.criar(ficha, id);
        jogo.incluir(jogador);
        if (id >= proximoId) {
            proximoId = id + 1;
        }
        painelCadastro.limpar();
        descartarBatalha();
        atualizarPersonagens();
    });
});

painelPersonagens.aoRemover((id: number) => {
    painelErro.executarSeguro(() => {
        jogo.excluir(id);
        descartarBatalha();
        atualizarPersonagens();
    });
});

painelPersonagens.aoRecuperarEnergia((id: number) => {
    painelErro.executarSeguro(() => {
        jogo.recuperarEnergia(id, PainelPersonagens.RECUPERACAO);
        controleBatalha.atualizarCartas();
    });
});

painelModo.aoPreparar(() => {
    painelErro.executarSeguro(() => {
        descartarBatalha();
        let config = painelModo.lerConfig();
        let batalha = FabricaBatalhas.criar(config);
        batalha.verificar();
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
        let participantes = FabricaBatalhas.participantes(ultimaConfig);
        for (let i = 0; i < participantes.length; i++) {
            participantes[i].restaurar();
        }
        let novaBatalha = FabricaBatalhas.criar(ultimaConfig);
        novaBatalha.verificar();
        batalhaAtual = novaBatalha;
        painelModo.mostrarResumo(novaBatalha, ultimaConfig);
        controleBatalha.definir(novaBatalha);
    });
});

atualizarPersonagens();