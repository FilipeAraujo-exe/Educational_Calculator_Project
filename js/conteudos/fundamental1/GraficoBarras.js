/**
 * Gráfico de barras e tabela de frequências a partir de dados digitados.
 */
class GraficoBarras extends Conteudo {
    constructor() {
        super({
            id: 'grafico-barras',
            nivel: 1,
            nome: 'Gráfico de barras',
            descricao: 'Monte um gráfico de barras e a tabela de frequências de uma pesquisa.',
            campos: [
                Campo.texto('nomes', 'Categorias (separe por ;)', 'Futebol; Vôlei; Basquete; Natação', { largo: true }),
                Campo.texto('valores', 'Quantidades (separe por ;)', '12; 7; 5; 6', { largo: true }),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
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
        if (quantidades.some((q) => q < 0)) throw new ErroEntrada('As quantidades não podem ser negativas.');

        const total = quantidades.reduce((soma, q) => soma + q, 0);
        if (total === 0) throw new ErroEntrada('Pelo menos uma quantidade precisa ser maior que zero.');

        const seguros = nomes.map((nome) => Formatador.escapar(nome.length > 18 ? nome.slice(0, 17) + '…' : nome));
        const maior = Math.max(...quantidades);
        const menor = Math.min(...quantidades);
        const nomesDoMaior = seguros.filter((_, i) => quantidades[i] === maior).join(' e ');
        const nomesDoMenor = seguros.filter((_, i) => quantidades[i] === menor).join(' e ');

        const linhas = seguros
            .map((nome, i) => `<tr><td style="text-align:left">${nome}</td><td>${f(quantidades[i])}</td><td>${Formatador.porcento(quantidades[i] / total)}</td></tr>`)
            .join('');
        const tabela =
            '<div class="planilha"><table>' +
            '<tr><th style="text-align:left">Categoria</th><th>Frequência absoluta</th><th>Frequência relativa</th></tr>' +
            `${linhas}<tr><th style="text-align:left">Total</th><th>${f(total)}</th><th>100%</th></tr>` +
            '</table></div>';

        return new Resultado(`Total = <mark>${f(total)}</mark> &nbsp; Mais votado: <mark>${nomesDoMaior}</mark>`)
            .passo(`Some todas as quantidades: ${quantidades.map(f).join(' + ')} = ${f(total)}`)
            .passo(`Tabela de frequências (relativa = quantidade ÷ total × 100):${tabela}`)
            .passo(`Maior frequência: ${nomesDoMaior} (${f(maior)}). Menor: ${nomesDoMenor} (${f(menor)}).`)
            .passo(`Média por categoria: ${f(total)} ÷ ${nomes.length} = ${f(total / nomes.length)}`)
            .passo('No gráfico, cada barra tem comprimento proporcional à quantidade. A maior barra aparece destacada.')
            .comFigura(Desenhos.barras(seguros, quantidades));
    }
}
