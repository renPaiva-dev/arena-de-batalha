import { CAMPOS_EXTRAS, CampoExtra, ClasseId, FichaPersonagem } from "./FabricaPersonagens.js";
import { buscar, criarElemento, limpar } from "./Tela.js";

export class PainelCadastro {
    private _form: HTMLFormElement;
    private _classe: HTMLSelectElement;
    private _id: HTMLInputElement;
    private _nome: HTMLInputElement;
    private _vida: HTMLInputElement;
    private _forca: HTMLInputElement;
    private _extras: HTMLElement;
    private _camposAtuais: CampoExtra[] = [];

    constructor(idForm: string) {
        this._form = buscar<HTMLFormElement>(idForm);
        this._classe = buscar<HTMLSelectElement>("classe-personagem");
        this._id = buscar<HTMLInputElement>("id-personagem");
        this._nome = buscar<HTMLInputElement>("nome-personagem");
        this._vida = buscar<HTMLInputElement>("vida-personagem");
        this._forca = buscar<HTMLInputElement>("ataque-personagem");
        this._extras = buscar<HTMLElement>("campos-especificos");

        this._classe.addEventListener("change", () => this.montarCamposExtras());
        this.montarCamposExtras();
    }

    aoEnviar(acao: () => void): void {
        this._form.addEventListener("submit", (evento) => {
            evento.preventDefault();
            acao();
        });
    }

    lerFicha(): FichaPersonagem {
        let classe = this.lerClasse();
        let nome = this._nome.value.trim();
        if (nome == "") {
            throw new Error("Informe o nome do combatente.");
        }

        let extras: Record<string, number> = {};
        for (let i = 0; i < this._camposAtuais.length; i++) {
            let campo = this._camposAtuais[i];
            let entrada = buscar<HTMLInputElement>(this.idDoCampo(campo));
            extras[campo.chave] = this.lerNumero(entrada, campo.rotulo);
        }

        return {
            classe: classe,
            nome: nome,
            vida: this.lerNumero(this._vida, "Vida"),
            forcaAtaque: this.lerNumero(this._forca, "Força de ataque"),
            extras: extras
        };
    }

    // Vazio = o main.ts gera o próximo ID. Preenchido, o Jogo recusa um ID repetido com JogadorDuplicadoError.
    lerId(): number | null {
        if (this._id.value.trim() == "") {
            return null;
        }
        let id = this.lerNumero(this._id, "ID");
        if (!Number.isInteger(id) || id <= 0) {
            throw new Error("O ID deve ser um número inteiro maior que zero.");
        }
        return id;
    }

    limpar(): void {
        this._id.value = "";
        this._nome.value = "";
        this._vida.value = "";
        this._forca.value = "";
        this.montarCamposExtras();
        this._nome.focus();
    }

    private lerClasse(): ClasseId {
        let valor = this._classe.value;
        if (Object.keys(CAMPOS_EXTRAS).indexOf(valor) == -1) {
            throw new Error("Escolha uma classe válida.");
        }
        return valor as ClasseId;
    }

    private lerNumero(entrada: HTMLInputElement, rotulo: string): number {
        let texto = entrada.value.trim();
        let numero = Number(texto);
        if (texto == "" || Number.isNaN(numero)) {
            throw new Error(`Informe um número válido em "${rotulo}".`);
        }
        return numero;
    }

    private montarCamposExtras(): void {
        limpar(this._extras);
        this._camposAtuais = CAMPOS_EXTRAS[this.lerClasse()];
        for (let i = 0; i < this._camposAtuais.length; i++) {
            let campo = this._camposAtuais[i];
            let id = this.idDoCampo(campo);

            let rotulo = criarElemento("label", undefined, `${campo.rotulo} (${campo.dica})`);
            rotulo.htmlFor = id;

            let entrada = criarElemento("input");
            entrada.type = "number";
            entrada.step = "any";
            entrada.id = id;
            entrada.required = true;

            let bloco = criarElemento("div", "campo");
            bloco.append(rotulo, entrada);
            this._extras.append(bloco);
        }
    }

    private idDoCampo(campo: CampoExtra): string {
        return `extra-${campo.chave}`;
    }
}