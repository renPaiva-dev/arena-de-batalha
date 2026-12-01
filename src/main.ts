import { Jogo } from "./Jogo.js";

let jogo: Jogo = new Jogo();

let app = document.getElementById("app");
if(app != null) {
    app.textContent = "Jogadores vivos: " + jogo.contarJogadoresVivos();
}
