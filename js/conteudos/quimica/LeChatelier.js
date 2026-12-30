/**
 * Química: deslocamento de equilíbrio (princípio de Le Chatelier).
 * Escolhendo a perturbação, diz para que lado o equilíbrio se desloca e o que acontece com K.
 */
class LeChatelier extends Conteudo {
    constructor() {
        super({
            id: 'le-chatelier',
            area: 'quimica',
            nivel: 2,
            nome: 'Deslocamento de equilíbrio (Le Chatelier)',
            descricao: 'Para que lado o equilíbrio se desloca quando se muda a concentração, a pressão ou a temperatura, ou quando se adiciona catalisador, e se a constante K muda.',
            dica: 'Informe se a reação direta é exotérmica ou endotérmica e quantos mols de GÁS há em cada lado (sólidos e líquidos não contam). Exemplo: N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g), ΔH < 0: 4 mols de gás nos reagentes e 2 nos produtos.',
            campos: [
                Campo.selecao('calor', 'Reação direta (→)', [['exo', 'exotérmica (ΔH < 0, libera calor)'], ['endo', 'endotérmica (ΔH > 0, absorve calor)']], 'exo'),
                Campo.numero('gr', 'Mols de gás nos reagentes', '4'),
                Campo.numero('gp', 'Mols de gás nos produtos', '2'),
                Campo.selecao('mudanca', 'O que mudou', [
                    ['+r', 'adicionou reagente'],
                    ['-r', 'retirou reagente'],
                    ['+p', 'adicionou produto'],
                    ['-p', 'retirou produto'],
                    ['+P', 'aumentou a pressão (diminuiu o volume)'],
                    ['-P', 'diminuiu a pressão (aumentou o volume)'],
                    ['+T', 'aumentou a temperatura'],
                    ['-T', 'diminuiu a temperatura'],
                    ['cat', 'adicionou catalisador'],
                    ['inerte', 'adicionou gás inerte com volume constante'],
                ], '+P'),
            ],
        });
    }

    formulas() {
        return [
            'Le Chatelier: o equilíbrio se desloca para diminuir a perturbação',
            'Concentração: desloca para o lado oposto ao que foi adicionado (ou para o lado do que foi retirado)',
            'Pressão: aumentar desloca para o lado com menos mols de gás',
            'Temperatura: aumentar favorece o sentido endotérmico; só a temperatura muda o valor de K',
            'Catalisador: não desloca, só faz chegar ao equilíbrio mais rápido',
        ];
    }

    calcular(valores) {
        const gr = Leitor.numero(valores.gr, 'Mols de gás nos reagentes');
        const gp = Leitor.numero(valores.gp, 'Mols de gás nos produtos');
        if (gr < 0 || gp < 0) throw new ErroEntrada('Os mols de gás não podem ser negativos.');
        const exo = valores.calor !== 'endo';
        const resultado = new Resultado();
        const D = 'para a direita (forma mais produtos)';
        const E = 'para a esquerda (forma mais reagentes)';
        let sentido;
        let porque;
        let K = 'K não muda (só a temperatura muda K)';
        switch (valores.mudanca) {
            case '+r': sentido = D; porque = 'o sistema consome o reagente que sobrou'; break;
            case '-r': sentido = E; porque = 'o sistema repõe o reagente que faltou'; break;
            case '+p': sentido = E; porque = 'o sistema consome o produto que sobrou'; break;
            case '-p': sentido = D; porque = 'o sistema repõe o produto retirado (é assim que a indústria aumenta o rendimento)'; break;
            case '+P':
            case '-P': {
                const aumenta = valores.mudanca === '+P';
                if (gr === gp) {
                    sentido = 'não se desloca';
                    porque = 'os dois lados têm o mesmo número de mols de gás';
                } else {
                    const menosGas = gr < gp ? 'esquerda' : 'direita';
                    const maisGas = menosGas === 'direita' ? 'esquerda' : 'direita';
                    const lado = aumenta ? menosGas : maisGas;
                    sentido = lado === 'direita' ? D : E;
                    porque = `${aumenta ? 'aumentar' : 'diminuir'} a pressão favorece o lado com ${aumenta ? 'menos' : 'mais'} mols de gás (${lado === 'direita' ? gp : gr} contra ${lado === 'direita' ? gr : gp})`;
                }
                break;
            }
            case '+T':
            case '-T': {
                const aquece = valores.mudanca === '+T';
                const endoDireita = !exo;
                const direita = aquece ? endoDireita : !endoDireita;
                sentido = direita ? D : E;
                porque = `${aquece ? 'aquecer' : 'resfriar'} favorece o sentido ${aquece ? 'endotérmico' : 'exotérmico'}, que é o ${direita ? 'direto' : 'inverso'} (a reação direta é ${exo ? 'exotérmica' : 'endotérmica'})`;
                K = direita ? 'K aumenta' : 'K diminui';
                break;
            }
            case 'cat': sentido = 'não se desloca'; porque = 'o catalisador acelera igualmente a reação direta e a inversa'; break;
            default: sentido = 'não se desloca'; porque = 'com volume constante, o gás inerte não muda as concentrações (pressões parciais) dos participantes';
        }
        resultado
            .passo(`Reação direta ${exo ? 'exotérmica' : 'endotérmica'}; gases: ${Formatador.numero(gr)} mol nos reagentes e ${Formatador.numero(gp)} mol nos produtos`)
            .passo(`O equilíbrio ${sentido.startsWith('não') ? sentido : `se desloca ${sentido}`}: ${porque}`)
            .passo(K);
        return resultado.definirResposta(sentido.startsWith('não') ? '<mark>Não se desloca</mark>' : `Desloca <mark>${sentido.split(' (')[0]}</mark>`);
    }
}
