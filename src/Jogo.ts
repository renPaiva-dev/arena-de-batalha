import { Jogador } from "./modelos/Jogador.js";
import { Mago } from "./modelos/Mago.js";

export class Jogo {
    private _jogadores: Jogador[] = [];

    incluir(jogador: Jogador): boolean {
      if(this.consultar(jogador.id) == null) {
        this._jogadores.push(jogador)
        return true;
      }
      return false;
    }

    consultar(id: number): Jogador | null {
        for(let i = 0; i< this._jogadores.length; i++) {
            if(this._jogadores[i].id == id) {
                return this._jogadores[i];
            }
        }
        return null;
    }

    excluir(id: number): boolean {
        if(this.consultar(id) != null) {
          for(let i=0; i < this._jogadores.length; i++) {
            if(this._jogadores[i].id == id) {
                this._jogadores.splice(i, 1)
                return true;
            }
          }
        }
        return false;
    }
    batalhar(idAtacante: number, idAdversario: number): void {
      let atacante = this.consultar(idAtacante);
      let adversario = this.consultar(idAdversario);

      if(atacante != null && adversario != null &&
         atacante.estaVivo() && adversario.estaVivo() &&
         atacante.id != adversario.id) {

        atacante.atacar(adversario);
        }
    }
    contarJogadoresVivos(): number {
        let contador = 0;
        for(let i = 0; i<this._jogadores.length;i++) {
            if(this._jogadores[i].estaVivo()) {
              contador += 1
            }
        }

        return contador;
    }
    recuperarMana(id: number, valor: number): void {
      let jogador = this.consultar(id);

      if(jogador instanceof Mago) {
        jogador.recuperarMana(valor);
      }
}
consultarMaisForte(): Jogador | null {
    let maisForte: Jogador | null = null;

    for(let i = 0; i < this._jogadores.length; i++) {

        let jogador = this._jogadores[i];

        if(jogador.estaVivo()) {
            if(maisForte == null || jogador.forcaAtaque > maisForte.forcaAtaque) {
                maisForte = jogador;
            }
        }
    }

    return maisForte;
}
listarJogadoresVivos(): Jogador[] {
    let jogadoresVivos: Jogador[] = [];

    for(let i = 0; i < this._jogadores.length; i++) {
        if(this._jogadores[i].estaVivo()) {
            jogadoresVivos.push(this._jogadores[i]);
        }
    }

    return jogadoresVivos;
}
duelar(id1: number, id2: number): Jogador | null {
    let jogador1 = this.consultar(id1);
    let jogador2 = this.consultar(id2);

    if(jogador1 == null || jogador2 == null || id1 == id2) {
        return null;
    }
    if(!jogador1.estaVivo() || !jogador2.estaVivo()) {
        return null;
    }

    while(true) {
        let vidaAntes1 = jogador1.vida;
        let vidaAntes2 = jogador2.vida;

        this.batalhar(id1, id2);
        if(!jogador2.estaVivo()) {
            return jogador1;
        }

        this.batalhar(id2, id1);
        if(!jogador1.estaVivo()) {
            return jogador2;
        }

        if(jogador1.vida == vidaAntes1 && jogador2.vida == vidaAntes2) {
            return null;
        }
    }
}
}
