import { Jogador } from "./modelos/Jogador.js";
import { Mago } from "./modelos/Mago.js";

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

    batalhar(idAtacante: number, idAdversario: number): void {
        const atacante = this.consultar(idAtacante);
        const adversario = this.consultar(idAdversario);

        if (atacante != null && adversario != null &&
            atacante.estaVivo() && adversario.estaVivo() &&
            atacante.id != adversario.id) {
            atacante.atacar(adversario);
        }
    }

    contarJogadoresVivos(): number {
        return this.listarJogadoresVivos().length;
    }

    recuperarMana(id: number, valor: number): void {
        const jogador = this.consultar(id);
        if (jogador instanceof Mago) {
            jogador.recuperarMana(valor);
        }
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

    duelar(id1: number, id2: number): Jogador | null {
        const jogador1 = this.consultar(id1);
        const jogador2 = this.consultar(id2);

        if (jogador1 == null || jogador2 == null || id1 == id2) {
            return null;
        }
        if (!jogador1.estaVivo() || !jogador2.estaVivo()) {
            return null;
        }

        while (true) {
            const vidaAntes1 = jogador1.vida;
            const vidaAntes2 = jogador2.vida;

            this.batalhar(id1, id2);
            if (!jogador2.estaVivo()) {
                return jogador1;
            }

            this.batalhar(id2, id1);
            if (!jogador1.estaVivo()) {
                return jogador2;
            }

            if (jogador1.vida == vidaAntes1 && jogador2.vida == vidaAntes2) {
                return null;
            }
        }
    }
}
