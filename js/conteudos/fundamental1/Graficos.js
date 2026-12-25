/**
 * Gráficos de uma pesquisa: colunas, barras, pictograma, linhas, setores e histograma,
 * com a tabela de frequências e as contas de cada tipo passo a passo.
 */
class Graficos extends Conteudo {
    static TIPOS = [
        ['colunas', 'Colunas'],
        ['barras', 'Barras (deitadas)'],
        ['pictograma', 'Pictograma (com figuras)'],
        ['linhas', 'Linhas (variação no tempo)'],
        ['setores', 'Setores (pizza)'],
        ['histograma', 'Histograma (dados em classes)'],
    ];

    constructor() {
        super({
            id: 'graficos',
            nivel: 1,
            nome: 'Gráficos e tabelas',
            descricao: 'Monte gráficos de colunas, barras, pictograma, linhas, setores (pizza) ou histograma, com a tabela de frequências.',
            campos: [
                Campo.selecao('tipo', 'Tipo de gráfico', Graficos.TIPOS, 'colunas'),
                Campo.texto('nomes', 'Categorias (separe por ;)', 'Futebol; Vôlei; Basquete; Natação', { largo: true }),
                Campo.texto('valores', 'Quantidades (separe por ;)', '12; 7; 5; 6', { largo: true }),
                Campo.numero('unidade', 'Cada figura vale', '2', { positivo: true }),
                Campo.texto('dados', 'Dados da pesquisa (separe por ;)', '4; 5; 5; 6; 6; 6; 7; 7; 7; 7; 8; 8; 8; 9; 10', { largo: true }),
                Campo.numero('amplitude', 'Largura de cada classe', '2', { positivo: true }),
            ],
            dica: 'Escolha o tipo de gráfico. Nas linhas, use períodos (ex.: Jan; Fev; Mar); no histograma, digite cada dado da pesquisa.',
        });
    }

    /**
     * Mostra só os campos do tipo escolhido. Todos os campos entram na resposta,
     * para que, ao trocar de tipo, os escondidos voltem a aparecer e os rótulos voltem ao normal.
     */
    rotulos(valores) {
        const histograma = valores.tipo === 'histograma';
        const linhas = valores.tipo === 'linhas';
        return {
            nomes: histograma ? null : linhas ? 'Períodos (separe por ;)' : 'Categorias (separe por ;)',
            valores: histograma ? null : linhas ? 'Valores (separe por ;)' : 'Quantidades (separe por ;)',
            unidade: valores.tipo === 'pictograma' ? 'Cada figura vale' : null,
            dados: histograma ? 'Dados da pesquisa (separe por ;)' : null,
            amplitude: histograma ? 'Largura de cada classe' : null,
        };
    }

    calcular(valores) {
        if (valores.tipo === 'histograma') return this.histograma(valores);

        const { nomes, quantidades } = this.lerCategorias(valores, valores.tipo === 'linhas');
        switch (valores.tipo) {
            case 'pictograma':
                return this.pictograma(nomes, quantidades, Leitor.numero(valores.unidade, 'Cada figura vale'));
            case 'linhas':
                return this.linhas(nomes, quantidades);
            case 'setores':
                return this.setores(nomes, quantidades);
            case 'barras':
                return this.colunasOuBarras(nomes, quantidades, true);
            default:
                return this.colunasOuBarras(nomes, quantidades, false);
        }
    }

    /** Lê as categorias e as quantidades e confere se combinam. */
    lerCategorias(valores, aceitaNegativos) {
        const nomes = String(valores.nomes || '')
            .split(';')
            .map((nome) => nome.trim())
            .filter(Boolean);
        const texto = String(valores.valores || '');
        const quantidades = Leitor.lista(texto.includes(';') ? texto : texto.replace(/\s+/g, ';'), 'Quantidades');

        if (!nomes.length) throw new ErroEntrada('Digite as categorias separadas por ponto e vírgula.');
        if (nomes.length !== quantidades.length) {
            throw new ErroEntrada(`Há ${nomes.length} categorias e ${quantidades.length} quantidades. Elas precisam ser iguais.`);
        }
        if (nomes.length > 15) throw new ErroEntrada('Use no máximo 15 categorias.');
        if (!aceitaNegativos && quantidades.some((q) => q < 0)) {
            throw new ErroEntrada('As quantidades não podem ser negativas.');
        }
        if (!aceitaNegativos && quantidades.every((q) => q === 0)) {
            throw new ErroEntrada('Pelo menos uma quantidade precisa ser maior que zero.');
        }

        return {
            nomes: nomes.map((nome) => Formatador.escapar(nome.length > 18 ? nome.slice(0, 17) + '…' : nome)),
            quantidades,
        };
    }

    static soma(lista) {
        return lista.reduce((total, valor) => total + valor, 0);
    }

    /** Tabela HTML no estilo das planilhas do site. */
    static tabela(cabecalho, linhas, rodape) {
        const celula = (texto, i, tag) => `<${tag}${i === 0 ? ' style="text-align:left"' : ''}>${texto}</${tag}>`;
        const linha = (partes, tag) => `<tr>${partes.map((parte, i) => celula(parte, i, tag)).join('')}</tr>`;
        return (
            '<div class="planilha"><table>' +
            linha(cabecalho, 'th') +
            linhas.map((partes) => linha(partes, 'td')).join('') +
            (rodape ? linha(rodape, 'th') : '') +
            '</table></div>'
        );
    }

    /** Nomes das categorias que têm um certo valor (para "mais votado" com empate). */
    static nomesCom(nomes, quantidades, valor) {
        return nomes.filter((_, i) => quantidades[i] === valor).join(' e ');
    }

    tabelaDeFrequencias(nomes, quantidades, total) {
        const f = Formatador.numero;
        return Graficos.tabela(
            ['Categoria', 'Frequência absoluta', 'Frequência relativa'],
            nomes.map((nome, i) => [nome, f(quantidades[i]), Formatador.porcento(quantidades[i] / total)]),
            ['Total', f(total), '100%'],
        );
    }

    colunasOuBarras(nomes, quantidades, deitadas) {
        const f = Formatador.numero;
        const total = Graficos.soma(quantidades);
        const maior = Math.max(...quantidades);
        const menor = Math.min(...quantidades);
        const nomesDoMaior = Graficos.nomesCom(nomes, quantidades, maior);
        const formato = deitadas ? 'barra' : 'coluna';

        return new Resultado(`Total = <mark>${f(total)}</mark> &nbsp; Mais votado: <mark>${nomesDoMaior}</mark>`)
            .passo(`Some todas as quantidades: ${quantidades.map(f).join(' + ')} = ${f(total)}`)
            .passo(`Tabela de frequências (relativa = quantidade ÷ total × 100):${this.tabelaDeFrequencias(nomes, quantidades, total)}`)
            .passo(`Maior frequência: ${nomesDoMaior} (${f(maior)}). Menor: ${Graficos.nomesCom(nomes, quantidades, menor)} (${f(menor)}).`)
            .passo(`Média por categoria: ${f(total)} ÷ ${nomes.length} = ${f(total / nomes.length)}`)
            .passo(`No gráfico, cada ${formato} tem ${deitadas ? 'comprimento' : 'altura'} proporcional à quantidade. A maior aparece destacada.`)
            .comFigura(deitadas ? GraficosEstatisticos.barras(nomes, quantidades) : GraficosEstatisticos.colunas(nomes, quantidades));
    }

    pictograma(nomes, quantidades, unidade) {
        const f = Formatador.numero;
        if (unidade <= 0) throw new ErroEntrada('Cada figura precisa valer mais que zero.');
        const figuras = quantidades.map((q) => q / unidade);
        if (Math.max(...figuras) > 20) {
            throw new ErroEntrada(`Ficariam ${f(Math.ceil(Math.max(...figuras)))} figuras numa linha. Aumente o valor de cada figura.`);
        }

        const total = Graficos.soma(quantidades);
        const maior = Math.max(...quantidades);
        const descreverFiguras = (n) => {
            const inteiras = Math.floor(n + 1e-9);
            const resto = n - inteiras;
            if (resto < 1e-9) return `${f(inteiras)} figura${inteiras === 1 ? '' : 's'}`;
            const pedaco = Math.abs(resto - 0.5) < 1e-9 ? 'meia figura' : `${f(Math.round(resto * 100) / 100)} de figura`;
            return inteiras ? `${f(inteiras)} figura${inteiras === 1 ? '' : 's'} e ${pedaco}` : pedaco;
        };
        const linhas = nomes
            .map((nome, i) => `${nome}: ${f(quantidades[i])} ÷ ${f(unidade)} = ${f(figuras[i])} → ${descreverFiguras(figuras[i])}`)
            .join('<br>');

        return new Resultado(`Total = <mark>${f(total)}</mark> &nbsp; Cada figura = <mark>${f(unidade)}</mark>`)
            .passo(`Legenda: cada figura vale ${f(unidade)}. Ela precisa aparecer junto do pictograma.`)
            .passo(`Número de figuras = quantidade ÷ valor da figura:<br>${linhas}`)
            .passo('Quando a divisão não é exata, desenha-se só um pedaço da figura (metade da figura vale metade do valor).')
            .passo(`Total: ${quantidades.map(f).join(' + ')} = ${f(total)}. Mais votado: ${Graficos.nomesCom(nomes, quantidades, maior)} (${f(maior)}).`)
            .comFigura(GraficosEstatisticos.pictograma(nomes, quantidades, unidade));
    }

    linhas(nomes, quantidades) {
        const f = Formatador.numero;
        if (nomes.length < 2) throw new ErroEntrada('O gráfico de linhas precisa de pelo menos dois períodos.');

        const variacoes = quantidades.slice(1).map((valor, i) => valor - quantidades[i]);
        const p = (n) => (n < 0 ? `(${f(n)})` : f(n));
        const textoVariacao = (v) => (v > 0 ? `aumentou ${f(v)}` : v < 0 ? `diminuiu ${f(-v)}` : 'ficou igual');
        const lista = variacoes
            .map((v, i) => `De ${nomes[i]} para ${nomes[i + 1]}: ${f(quantidades[i + 1])} − ${p(quantidades[i])} = ${f(v)} (${textoVariacao(v)})`)
            .join('<br>');

        const maior = Math.max(...quantidades);
        const menor = Math.min(...quantidades);
        const maiorAumento = Math.max(...variacoes);
        const maiorQueda = Math.min(...variacoes);
        const trecho = (valor) => {
            const i = variacoes.indexOf(valor);
            return `de ${nomes[i]} para ${nomes[i + 1]}`;
        };
        const tendencia = quantidades[quantidades.length - 1] - quantidades[0];

        const resultado = new Resultado(
            `Maior: <mark>${f(maior)}</mark> (${Graficos.nomesCom(nomes, quantidades, maior)}) &nbsp; ` +
                `Menor: <mark>${f(menor)}</mark> (${Graficos.nomesCom(nomes, quantidades, menor)})`,
        )
            .passo(`Variação de um período para o seguinte (valor novo − valor anterior):<br>${lista}`)
            .passo(`Maior valor: ${f(maior)}. Menor valor: ${f(menor)}. Amplitude: ${f(maior)} − ${p(menor)} = ${f(maior - menor)}`);

        if (maiorAumento > 0) resultado.passo(`Maior aumento: ${f(maiorAumento)}, ${trecho(maiorAumento)} (a linha mais inclinada para cima).`);
        if (maiorQueda < 0) resultado.passo(`Maior queda: ${f(-maiorQueda)}, ${trecho(maiorQueda)} (a linha mais inclinada para baixo).`);

        return resultado
            .passo(
                `Do primeiro ao último período, o valor ${textoVariacao(tendencia)}` +
                    `${tendencia === 0 ? '' : ` (${f(quantidades[quantidades.length - 1])} − ${p(quantidades[0])} = ${f(tendencia)})`}.`,
            )
            .passo(`Média dos períodos: ${f(Graficos.soma(quantidades))} ÷ ${nomes.length} = ${f(Graficos.soma(quantidades) / nomes.length)}`)
            .comFigura(GraficosEstatisticos.linhas(nomes, quantidades));
    }

    setores(nomes, quantidades) {
        const f = Formatador.numero;
        const total = Graficos.soma(quantidades);
        const angulos = quantidades.map((q) => (q / total) * 360);
        const umaCasa = (n) => f(Math.round(n * 10) / 10);
        const tabela = Graficos.tabela(
            ['Categoria', 'Quantidade', 'Porcentagem', 'Ângulo do setor'],
            nomes.map((nome, i) => [nome, f(quantidades[i]), Formatador.porcento(quantidades[i] / total), `${umaCasa(angulos[i])}°`]),
            ['Total', f(total), '100%', '360°'],
        );
        const contas = nomes
            .map((nome, i) => `${nome}: ${f(quantidades[i])} ÷ ${f(total)} × 360° = ${umaCasa(angulos[i])}°`)
            .join('<br>');
        const maior = Math.max(...quantidades);

        return new Resultado(`Total = <mark>${f(total)}</mark> &nbsp; Maior setor: <mark>${Graficos.nomesCom(nomes, quantidades, maior)}</mark>`)
            .passo(`Some todas as quantidades: ${quantidades.map(f).join(' + ')} = ${f(total)}. O círculo inteiro (360°) representa esse total.`)
            .passo(`Porcentagem de cada categoria: quantidade ÷ total × 100. Ângulo do setor: quantidade ÷ total × 360°:<br>${contas}`)
            .passo(`Tabela do gráfico:${tabela}`)
            .passo('Confira: as porcentagens somam 100% e os ângulos somam 360°. Com transferidor, desenhe cada ângulo a partir do centro.')
            .comFigura(GraficosEstatisticos.setores(nomes, quantidades));
    }

    histograma(valores) {
        const f = Formatador.numero;
        const dados = Leitor.lista(valores.dados, 'Dados da pesquisa');
        const largura = Leitor.numero(valores.amplitude, 'Largura de cada classe');
        if (dados.length < 2) throw new ErroEntrada('Digite pelo menos dois dados.');
        if (largura <= 0) throw new ErroEntrada('A largura de cada classe precisa ser maior que zero.');

        const menor = Math.min(...dados);
        const maior = Math.max(...dados);
        const inicio = Math.floor(menor / largura) * largura;
        const classes = Math.floor((maior - inicio) / largura + 1e-9) + 1;
        if (classes > 20) throw new ErroEntrada(`Ficariam ${classes} classes. Use uma largura de classe maior.`);

        const arredonda = (n) => Math.round(n * 1e9) / 1e9;
        const limites = Array.from({ length: classes + 1 }, (_, i) => arredonda(inicio + i * largura));
        const frequencias = Array(classes).fill(0);
        dados.forEach((dado) => {
            const i = Math.min(Math.floor((dado - inicio) / largura + 1e-9), classes - 1);
            frequencias[i]++;
        });

        const n = dados.length;
        const tabela = Graficos.tabela(
            ['Classe', 'Frequência', 'Frequência relativa'],
            frequencias.map((freq, i) => [`${f(limites[i])} ⊢ ${f(limites[i + 1])}`, f(freq), Formatador.porcento(freq / n)]),
            ['Total', f(n), '100%'],
        );
        const maiorFrequencia = Math.max(...frequencias);
        const modais = frequencias
            .map((freq, i) => (freq === maiorFrequencia ? `${f(limites[i])} ⊢ ${f(limites[i + 1])}` : null))
            .filter(Boolean)
            .join(' e ');
        const ordenados = [...dados].sort((a, b) => a - b);

        return new Resultado(`${f(classes)} classes &nbsp; Classe modal: <mark>${modais}</mark>`)
            .passo(`Dados em ordem (${f(n)} valores): ${ordenados.map(f).join('; ')}`)
            .passo(`Menor valor: ${f(menor)}. Maior valor: ${f(maior)}. Amplitude total: ${f(maior)} − ${f(menor)} = ${f(arredonda(maior - menor))}`)
            .passo(
                `Classes de largura ${f(largura)}, começando em ${f(inicio)}. ` +
                    `O símbolo ⊢ quer dizer que a classe inclui o primeiro número e não inclui o último.`,
            )
            .passo(`Conte quantos dados caem em cada classe:${tabela}`)
            .passo(`Classe modal (a de maior frequência): ${modais}, com ${f(maiorFrequencia)} dado${maiorFrequencia === 1 ? '' : 's'}.`)
            .passo('No histograma, as colunas ficam encostadas, porque as classes são intervalos seguidos de números.')
            .comFigura(GraficosEstatisticos.histograma(limites, frequencias));
    }
}
