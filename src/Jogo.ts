import { Jogador } from "./modelos/Jogador.js";

export class Jogo {
    private _jogadores: Jogador[] = [];

    incluir(jogador: Jogador): boolean {
        if (this.consultar(jogador.id) != null) {
            return false;
        }
        this._jogadores.push(jogador);
        return true;
    }

    consultar(id: number): Jogador | null {
        return this._jogadores.find(jogador => jogador.id == id) ?? null;
    }

    excluir(id: number): boolean {
        const indice = this._jogadores.findIndex(jogador => jogador.id == id);
        if (indice == -1) {
            return false;
        }
        this._jogadores.splice(indice, 1);
        return true;
    }

    contarJogadoresVivos(): number {
        return this.listarJogadoresVivos().length;
    }

    recuperarEnergia(id: number, valor: number): number {
        const jogador = this.consultar(id);
        return jogador == null ? 0 : jogador.recuperarEnergia(valor);
    }

    consultarMaisForte(): Jogador | null {
        let maisForte: Jogador | null = null;
        for (const jogador of this.listarJogadoresVivos()) {
            if (maisForte == null || jogador.forcaAtaque > maisForte.forcaAtaque) {
                maisForte = jogador;
            }
        }
        return maisForte;
    }

    listarJogadores(): Jogador[] {
        return [...this._jogadores];
    }

    listarJogadoresVivos(): Jogador[] {
        return this._jogadores.filter(jogador => jogador.estaVivo());
    }
}
