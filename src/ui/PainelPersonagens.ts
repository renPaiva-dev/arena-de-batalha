import { Jogador } from "../modelos/Jogador.js";
import { criarAtributosExtras, criarBlocoEspecial, identificarClasse, rotuloDaClasse } from "./DetalhesDaClasse.js";
import { buscar, criarElemento, criarLinhaAtributo, criarMedidor, limpar } from "./Tela.js";

/**
 * Lista de cards. Recebe os jogadores e desenha o que os getters e métodos de consulta
 * do domínio informam (vida, energia, habilidade, estaVivo, podeUsarHabilidade).
 * Não altera nenhum personagem.
 */
export class PainelPersonagens {
    private _raiz: HTMLElement;
    private _aoRemover: ((id: number) => void) | null = null;

    // Escala visual da barra de energia. O limite real é regra do domínio (Jogador).
    private static readonly ESCALA_ENERGIA = 100;

    constructor(idRaiz: string) {
        this._raiz = buscar<HTMLElement>(idRaiz);
    }

    aoRemover(acao: (id: number) => void): void {
        this._aoRemover = acao;
    }

    renderizar(jogadores: Jogador[]): void {
        limpar(this._raiz);
        if (jogadores.length == 0) {
            this._raiz.append(criarElemento("p", "vazio",
                "Nenhum combatente cadastrado ainda. Use o formulário acima para convocar o primeiro."));
            return;
        }
        for (let i = 0; i < jogadores.length; i++) {
            this._raiz.append(this.criarCarta(jogadores[i]));
        }
    }

    private criarCarta(jogador: Jogador): HTMLElement {
        let vivo = jogador.estaVivo();
        let carta = criarElemento("article", vivo ? "carta" : "carta derrotado");
        carta.dataset.classe = identificarClasse(jogador) ?? "desconhecida";
        carta.dataset.id = String(jogador.id);

        let topo = criarElemento("header", "carta-topo");
        topo.append(criarElemento("h3", undefined, vivo ? jogador.nome : `${jogador.nome} †`));
        topo.append(criarElemento("p", "carta-classe", rotuloDaClasse(jogador)));
        carta.append(topo);

        carta.append(criarMedidor("Vida", jogador.vida, jogador.vidaMaxima, "medidor-vida"));
        carta.append(criarMedidor("Energia", jogador.energia, PainelPersonagens.ESCALA_ENERGIA, "medidor-energia"));

        let atributos = criarElemento("dl", "atributos");
        atributos.append(criarLinhaAtributo("Força de ataque", String(jogador.forcaAtaque)));
        let extras = criarAtributosExtras(jogador);
        for (let i = 0; i < extras.length; i++) {
            atributos.append(extras[i]);
        }
        carta.append(atributos);

        carta.append(this.criarHabilidade(jogador, vivo));

        let especial = criarBlocoEspecial(jogador);
        if (especial != null) {
            carta.append(especial);
        }

        let remover = criarElemento("button", "botao-secundario carta-remover", "Remover");
        remover.type = "button";
        remover.addEventListener("click", () => {
            if (this._aoRemover != null) {
                this._aoRemover(jogador.id);
            }
        });
        carta.append(remover);
        return carta;
    }

    private criarHabilidade(jogador: Jogador, vivo: boolean): HTMLElement {
        let bloco = criarElemento("div", "habilidade");

        let estado = "Derrotado";
        if (vivo) {
            estado = jogador.podeUsarHabilidade() ? "Habilidade pronta" : "Habilidade indisponível agora";
        }
        let selo = criarElemento("p", jogador.podeUsarHabilidade() ? "habilidade-estado pronta" : "habilidade-estado", estado);

        bloco.append(selo);
        bloco.append(criarElemento("p", "habilidade-custo", `Custo: ${jogador.custoHabilidade()} de energia`));
        bloco.append(criarElemento("p", "habilidade-descricao", jogador.descreverHabilidade()));
        return bloco;
    }
}