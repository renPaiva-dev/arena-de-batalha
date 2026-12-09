import { Jogador } from "../modelos/Jogador.js";
import { ModoBatalha } from "../batalhas/ModoBatalha.js";
import { rotuloDaClasse } from "./DetalhesDaClasse.js";
import { ConfigBatalha, ModoId } from "./FabricaBatalhas.js";
import { buscar, criarElemento, limpar } from "./Tela.js";

const DESCRICOES: Record<ModoId, string> = {
    duelo: "Dois combatentes se enfrentam, turno a turno, até um deles cair.",
    sobrevivencia: "Um herói enfrenta os adversários um de cada vez, em ondas, e descansa entre elas.",
    coroa: "Todos contra todos: quem derrota alguém primeiro conquista a coroa, e a coroa vira alvo de todos.",
    equipes: "Duas equipes se enfrentam: cada uma ataca o adversário mais forte e, ao fim do turno, apoia o aliado mais ferido."
};

export class PainelModo {
    private _modo: HTMLSelectElement;
    private _descricao: HTMLElement;
    private _participantes: HTMLElement;
    private _limite: HTMLInputElement;
    private _botao: HTMLButtonElement;
    private _resumo: HTMLElement;
    private _jogadores: Jogador[] = [];

    constructor() {
        this._modo = buscar<HTMLSelectElement>("select-modo");
        this._descricao = buscar<HTMLElement>("descricao-modo");
        this._participantes = buscar<HTMLElement>("participantes");
        this._limite = buscar<HTMLInputElement>("limite-turnos");
        this._botao = buscar<HTMLButtonElement>("btn-preparar-batalha");
        this._resumo = buscar<HTMLElement>("resumo-batalha");

        this._modo.addEventListener("change", () => this.renderizar(null));
        this.renderizar(null);
    }

    aoPreparar(acao: () => void): void {
        this._botao.addEventListener("click", acao);
    }

    atualizarJogadores(jogadores: Jogador[]): void {
        let escolhas = this.capturarEscolhas();
        this._jogadores = jogadores.slice();
        this.renderizar(escolhas);
    }

    lerConfig(): ConfigBatalha {
        if (this._jogadores.length == 0) {
            throw new Error("Cadastre combatentes antes de preparar a batalha.");
        }
        let limite = this.lerLimite();
        switch (this.lerModo()) {
            case "duelo":
                return {
                    modo: "duelo",
                    jogador1: this.jogadorSelecionado("jogador1"),
                    jogador2: this.jogadorSelecionado("jogador2"),
                    limiteTurnos: limite
                };
            case "sobrevivencia":
                return {
                    modo: "sobrevivencia",
                    heroi: this.jogadorSelecionado("heroi"),
                    ondas: this.jogadoresMarcados("ondas"),
                    limiteTurnos: limite
                };
            case "equipes":
                return {
                    modo: "equipes",
                    equipeA: this.jogadoresMarcados("equipeA"),
                    equipeB: this.jogadoresMarcados("equipeB"),
                    limiteTurnos: limite
                };
            default:
                return { modo: "coroa", participantes: this.jogadoresMarcados("participantes"), limiteTurnos: limite };
        }
    }

    mostrarResumo(batalha: ModoBatalha, config: ConfigBatalha): void {
        let texto = "";
        if (config.modo == "duelo") {
            texto = `${config.jogador1.nome} contra ${config.jogador2.nome}.`;
        } else if (config.modo == "sobrevivencia") {
            texto = `${config.heroi.nome} enfrentará ${config.ondas.length} adversário(s), na ordem de cadastro.`;
        } else if (config.modo == "equipes") {
            texto = `Equipe A com ${config.equipeA.length} combatente(s) contra Equipe B com ${config.equipeB.length}.`;
        } else {
            texto = `${config.participantes.length} participantes disputam a coroa.`;
        }
        this._resumo.textContent = `Batalha preparada (${batalha.nome}): ${texto} Limite de ${batalha.limiteTurnos} turnos.`;
        this._resumo.hidden = false;
    }

    limparResumo(): void {
        this._resumo.textContent = "";
        this._resumo.hidden = true;
    }

    private lerModo(): ModoId {
        let valor = this._modo.value;
        if (valor != "duelo" && valor != "sobrevivencia" && valor != "coroa" && valor != "equipes") {
            throw new Error("Escolha um modo de batalha válido.");
        }
        return valor;
    }

    private lerLimite(): number | undefined {
        let texto = this._limite.value.trim();
        if (texto == "") {
            return undefined;
        }
        let numero = Number(texto);
        if (Number.isNaN(numero)) {
            throw new Error('Informe um número válido em "Limite de turnos".');
        }
        return numero;
    }

    private renderizar(escolhas: Map<string, string[]> | null): void {
        limpar(this._participantes);
        let modo = this.lerModo();
        this._descricao.textContent = DESCRICOES[modo];

        if (modo == "duelo") {
            this._participantes.append(this.criarSelect("jogador1", "Primeiro combatente", escolhas, 0));
            this._participantes.append(this.criarSelect("jogador2", "Segundo combatente", escolhas, 1));
        } else if (modo == "sobrevivencia") {
            this._participantes.append(this.criarSelect("heroi", "Herói", escolhas, 0));
            this._participantes.append(this.criarOpcoes("ondas", "Adversários, na ordem de cadastro", escolhas));
        } else if (modo == "equipes") {
            this._participantes.append(this.criarOpcoes("equipeA", "Equipe A", escolhas));
            this._participantes.append(this.criarOpcoes("equipeB", "Equipe B", escolhas));
        } else {
            this._participantes.append(this.criarOpcoes("participantes", "Participantes", escolhas));
        }
    }

    private criarSelect(nome: string, rotulo: string, escolhas: Map<string, string[]> | null, padrao: number): HTMLElement {
        let id = `part-${nome}`;
        let campo = criarElemento("div", "campo");
        let legenda = criarElemento("label", undefined, rotulo);
        legenda.htmlFor = id;

        let select = criarElemento("select");
        select.id = id;
        select.name = nome;
        select.addEventListener("change", () => { select.dataset.tocado = "sim"; });
        for (let i = 0; i < this._jogadores.length; i++) {
            let opcao = criarElemento("option", undefined, this.descreverJogador(this._jogadores[i]));
            opcao.value = String(this._jogadores[i].id);
            select.append(opcao);
        }

        let salvo = escolhas?.get(nome);
        if (salvo != undefined && salvo.length > 0 && this.existeOpcao(select, salvo[0])) {
            select.value = salvo[0];
        } else if (this._jogadores.length > 0) {
            select.selectedIndex = Math.min(padrao, this._jogadores.length - 1);
        }

        campo.append(legenda, select);
        return campo;
    }

    private criarOpcoes(nome: string, rotulo: string, escolhas: Map<string, string[]> | null): HTMLElement {
        let grupo = criarElemento("div", "opcoes-grupo");
        grupo.append(criarElemento("p", "opcoes-titulo", rotulo));

        let marcados = escolhas?.get(nome) ?? [];
        let lista = criarElemento("div", "opcoes");
        for (let i = 0; i < this._jogadores.length; i++) {
            let jogador = this._jogadores[i];
            let caixa = criarElemento("input");
            caixa.type = "checkbox";
            caixa.name = nome;
            caixa.value = String(jogador.id);
            caixa.checked = marcados.indexOf(caixa.value) != -1;

            let item = criarElemento("label", "opcao");
            item.append(caixa, criarElemento("span", undefined, this.descreverJogador(jogador)));
            lista.append(item);
        }
        if (this._jogadores.length == 0) {
            lista.append(criarElemento("p", "vazio", "Cadastre combatentes para escolhê-los aqui."));
        }
        grupo.append(lista);
        return grupo;
    }

    private capturarEscolhas(): Map<string, string[]> {
        let escolhas = new Map<string, string[]>();
        let selects = this._participantes.querySelectorAll<HTMLSelectElement>("select");
        for (let i = 0; i < selects.length; i++) {
            if (selects[i].dataset.tocado == "sim") {
                escolhas.set(selects[i].name, [selects[i].value]);
            }
        }
        let caixas = this._participantes.querySelectorAll<HTMLInputElement>('input[type="checkbox"]:checked');
        for (let i = 0; i < caixas.length; i++) {
            let atuais = escolhas.get(caixas[i].name) ?? [];
            atuais.push(caixas[i].value);
            escolhas.set(caixas[i].name, atuais);
        }
        return escolhas;
    }

    private jogadorSelecionado(nome: string): Jogador {
        let select = this._participantes.querySelector<HTMLSelectElement>(`select[name="${nome}"]`);
        let jogador = select == null ? null : this.buscarJogador(Number(select.value));
        if (jogador == null) {
            throw new Error("Escolha todos os combatentes da batalha.");
        }
        return jogador;
    }

    private jogadoresMarcados(nome: string): Jogador[] {
        let escolhidos: Jogador[] = [];
        let caixas = this._participantes.querySelectorAll<HTMLInputElement>(`input[name="${nome}"]:checked`);
        for (let i = 0; i < caixas.length; i++) {
            let jogador = this.buscarJogador(Number(caixas[i].value));
            if (jogador != null) {
                escolhidos.push(jogador);
            }
        }
        return escolhidos;
    }

    private buscarJogador(id: number): Jogador | null {
        for (let i = 0; i < this._jogadores.length; i++) {
            if (this._jogadores[i].id == id) {
                return this._jogadores[i];
            }
        }
        return null;
    }

    private existeOpcao(select: HTMLSelectElement, valor: string): boolean {
        for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].value == valor) {
                return true;
            }
        }
        return false;
    }

    private descreverJogador(jogador: Jogador): string {
        let marca = jogador.estaVivo() ? "" : " †";
        return `${jogador.nome}${marca} (${rotuloDaClasse(jogador)})`;
    }
}