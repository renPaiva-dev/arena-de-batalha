class Jogador {
    private _id: number;
    private _nome: string;
    private _vida: number;
    private _forcaAtaque: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number) {
        if(vida < 0 || vida > 100 || forcaAtaque <= 0) {
            throw new Error("Todos os atributos devem possuir valores válidos")
        }
        this._id = id;
        this._nome = nome;
        this._vida = vida;
        this._forcaAtaque = forcaAtaque;

    }
    get id() {
        return this._id;
    }
    get nome() {
        return this._nome;
    }
    get vida() {
        return this._vida;
    }
    get forcaAtaque() {
        return this._forcaAtaque;
    }
    set nome(nome: string) {
        this._nome = nome;
    }

    atacar(adversario: Jogador): void {
      if(adversario.estaVivo() == true && this.estaVivo() == true) {
        adversario.receberDano(this.forcaAtaque);
      }
    }
    receberDano(valor: number): void {
        if(valor > 0 && this._vida > 0) {
          let vidaTemp: number = this._vida - valor;
        if(vidaTemp > 0) {
          this._vida = vidaTemp;
        } else {
          this._vida = 0;
        }}

    }
    estaVivo(): boolean {
        if(this._vida > 0) {
            return true;
        } else {
            return false;
        }
    }
    recuperarVida(valor: number): void {
        if(valor > 0) {
         let vidaTemp: number = this._vida + valor;
        if(vidaTemp <= 100) {
            this._vida = vidaTemp;
        } else {
            this._vida = 100;
        }
        }

    }

}

class Guerreiro extends Jogador {
    private _bonusAtaque: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number, bonusAtaque: number) {
        if(vida < 0 || vida > 100 || forcaAtaque <= 0 || bonusAtaque < 0) {
            throw new Error("Todos os atributos devem possuir valores válidos")
        }
        super(id, nome, vida, forcaAtaque)
        this._bonusAtaque = bonusAtaque;

    }

    get bonusAtaque() {
        return this._bonusAtaque;
    }

    set bonusAtaque(bonusAtaque: number) {
        if(bonusAtaque >= 0) {
            this._bonusAtaque = bonusAtaque;
        }
    }

    public atacar(adversario: Jogador): void {
        if(adversario.estaVivo() == true && this.estaVivo() == true) {
            super.atacar(adversario);
            adversario.receberDano(this.bonusAtaque)
        }
    }


}

class Mago extends Jogador {
    private _mana: number;

    constructor(id: number, nome: string, vida: number, forcaAtaque: number, mana: number) {
        if(vida < 0 || vida > 100 || forcaAtaque <= 0 || mana < 0 || mana > 100) {
            throw new Error("Todos os atributos devem possuir valores válidos")
        }
        super(id, nome, vida, forcaAtaque)
        this._mana = mana;

    }

    get mana() {
        return this._mana;
    }

    public atacar(adversario: Jogador): void {
        if(adversario.estaVivo() == true && this.estaVivo() == true) {
            super.atacar(adversario);
            if(this._mana >= 10) {
                super.atacar(adversario);
                this._mana -= 10;
            }
        }

    }
    public recuperarMana(valor: number): void {
        let manaTemp: number = this._mana + valor;

        if( manaTemp <= 100 && valor > 0) {
            this._mana = manaTemp;
        } else if(valor > 0) {
            this._mana = 100;
        }
    }
}

class Jogo {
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



let jogo: Jogo = new Jogo();

// id, nome, vida, forca
let jogadorArthur: Jogador = new Jogador(1, "Arthur", 100, 15)
let jogadorThor: Guerreiro = new Guerreiro(2, "Thor", 100, 20, 10)
let jogadorMerlin: Mago = new Mago(3, "Merlin", 100, 15, 20)

jogo.incluir(jogadorArthur)
jogo.incluir(jogadorThor)
jogo.incluir(jogadorMerlin)

jogadorArthur.atacar(jogadorThor);
jogadorThor.atacar(jogadorMerlin);
jogadorMerlin.atacar(jogadorArthur);
jogadorMerlin.atacar(jogadorArthur);
jogadorMerlin.atacar(jogadorArthur);
jogadorThor.atacar(jogadorArthur);
jogadorArthur.atacar(jogadorThor);
console.log(jogo.contarJogadoresVivos())
console.log(jogo.listarJogadoresVivos())
jogadorMerlin.recuperarMana(30);
console.log(jogo.consultarMaisForte());
let jogadorInvalido: Jogador = new Jogador(2, "Invalido", 100, 15)
console.log(jogo.incluir(jogadorInvalido))





