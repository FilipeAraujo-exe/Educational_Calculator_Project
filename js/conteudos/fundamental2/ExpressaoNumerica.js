/**
 * Expressões numéricas resolvidas na ordem correta, uma operação por vez.
 * O trabalho pesado fica na classe AvaliadorExpressao.
 */
class ExpressaoNumerica extends Conteudo {
    constructor() {
        super({
            id: 'expressao',
            nivel: 2,
            nome: 'Expressão numérica',
            descricao: 'Resolve qualquer expressão respeitando a ordem: parênteses, potência, × e ÷, + e −.',
            campos: [
                Campo.texto('e', 'Expressão', '[ 2 + 3 × (8 − 5)^2 ] ÷ 4 − 1', { largo: true }),
            ],
            dica: 'Use + − × ÷ (ou * e /), ^ para potência e ( ) [ ] { }.',
        });
    }

    calcular(valores) {
        const avaliador = new AvaliadorExpressao(valores.e);
        const { valor, passos } = avaliador.resolver();

        const resultado = new Resultado(`= <mark>${Formatador.numero(valor)}</mark>`);
        passos.forEach((passo, i) => {
            // No modo "Só a conta" fica só a expressão de cada linha, sem o motivo.
            const conta = i === 0 ? passo : passo.replace(/^<small>.*?<\/small><br>/, '');
            resultado.passo(passo, conta);
        });
        return resultado;
    }
}
