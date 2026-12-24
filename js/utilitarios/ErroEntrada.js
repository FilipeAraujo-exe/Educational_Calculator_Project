/**
 * Erro lançado quando o aluno digita um valor inválido ou incompleto.
 * A interface mostra a mensagem como uma dica, sem travar o site.
 */
class ErroEntrada extends Error {
    constructor(mensagem) {
        super(mensagem);
        this.name = 'ErroEntrada';
    }
}
