import { Jogador } from "./modelos/Jogador.js";
import { JogadorDuplicadoError, JogadorNaoEncontradoError, JogadorDerrotadoError } from "./excecoes/ExcecoesDoJogo.js";

export class Jogo {
    private _jogadores: Jogador[] = [];

    incluir(jogador: Jogador): boolean {
        let existente = this.consultar(jogador.id);
        if (existente != null) {
            throw new JogadorDuplicadoError(existente.nome, jogador.id);
        }
        this._jogadores.push(jogador);
        return true;
    }

    consultar(id: number): Jogador | null {
        for (let i = 0; i < this._jogadores.length; i++) {
            if (this._jogadores[i].id == id) {
                return this._jogadores[i];
            }
        }
        return null;
    }

    excluir(id: number): boolean {
        for (let i = 0; i < this._jogadores.length; i++) {
            if (this._jogadores[i].id == id) {
                this._jogadores.splice(i, 1);
                return true;
            }
        }
        throw new JogadorNaoEncontradoError(id);
    }

    contarJogadoresVivos(): number {
        return this.listarJogadoresVivos().length;
    }

    recuperarEnergia(id: number, valor: number): number {
        let jogador = this.consultar(id);
        if (jogador == null) {
            throw new JogadorNaoEncontradoError(id);
        }
        if (!jogador.estaVivo()) {
            throw new JogadorDerrotadoError(jogador.nome, "recuperar energia");
        }
        return jogador.recuperarEnergia(valor);
    }

    consultarMaisForte(): Jogador | null {
        let maisForte: Jogador | null = null;
        let vivos = this.listarJogadoresVivos();
        for (let i = 0; i < vivos.length; i++) {
            if (maisForte == null || vivos[i].forcaAtaque > maisForte.forcaAtaque) {
                maisForte = vivos[i];
            }
        }
        return maisForte;
    }

    listarJogadores(): Jogador[] {
        return this._jogadores.slice();
    }

    listarJogadoresVivos(): Jogador[] {
        let vivos: Jogador[] = [];
        for (let i = 0; i < this._jogadores.length; i++) {
            if (this._jogadores[i].estaVivo()) {
                vivos.push(this._jogadores[i]);
            }
        }
        return vivos;
    }
}
