import { Jogo } from "./Jogo.js";
import { PainelErro } from "./ui/PainelErro.js";

const jogo: Jogo = new Jogo();
const painelErro: PainelErro = new PainelErro("alerta-erro");

painelErro.executarSeguro(() => {
    throw new Error("Teste do banner: se você está lendo isto, o tratamento de erros está ligado.");
});
