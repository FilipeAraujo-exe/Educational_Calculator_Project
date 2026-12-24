/**
 * Lembra o último conteúdo aberto e os valores digitados, no navegador do aluno.
 * Se o navegador bloquear o localStorage, o site continua funcionando sem lembrar.
 */
class Armazenamento {
    constructor(chave = 'conta-comigo') {
        this.chave = chave;
    }

    carregar() {
        try {
            return JSON.parse(localStorage.getItem(this.chave)) || {};
        } catch {
            return {};
        }
    }

    salvar(dados) {
        try {
            localStorage.setItem(this.chave, JSON.stringify(dados));
        } catch {
            // Sem armazenamento disponível: ignora.
        }
    }
}
