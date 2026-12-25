/**
 * Gera uma página própria para cada calculadora (calculadora/<id>.html) e o sitemap.xml.
 *
 * Por quê: o Google mostra páginas, não partes de página. Com uma página por calculadora,
 * cada uma tem endereço, título e descrição próprios, e pode aparecer sozinha numa busca
 * como "calculadora de função do 1º grau".
 *
 * Cada página é uma cópia do index.html com:
 *   - os caminhos de css/, js/ e imagens começando com ../ (a página fica dentro da pasta);
 *   - o trecho entre <!-- seo:inicio --> e <!-- seo:fim --> trocado pelo título, descrição,
 *     endereço e dados para o Google daquela calculadora;
 *   - o nome da calculadora como título principal (h1);
 *   - o menu, o formulário, as fórmulas e um exemplo resolvido (com os valores padrão) já
 *     escritos no HTML, para o Google e as IAs lerem a página mesmo sem rodar o JavaScript.
 * O index.html também recebe o menu escrito no HTML (com links para essas páginas).
 *
 * Rode de novo sempre que mudar o index.html ou criar, renomear ou descrever um conteúdo:
 *     node ferramentas/gerar-paginas.js
 * Não edite os arquivos da pasta calculadora/ à mão: eles são apagados e refeitos aqui.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const PERGUNTAS = require('./perguntas-frequentes.js');

const SITE = 'https://quantixlab.com.br';
const RAIZ = path.join(__dirname, '..');
const ler = (arquivo) => fs.readFileSync(path.join(RAIZ, arquivo), 'utf8');

/* ---------- 1. Carrega os conteúdos com o mesmo código do site ---------- */

const modelo = ler('index.html');
const scripts = [...modelo.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)]
    .map((achado) => achado[1])
    .filter((arquivo) => /^js\/(utilitarios|nucleo|visual|conteudos)\//.test(arquivo) || arquivo === 'js/CatalogoPadrao.js');

const contexto = vm.createContext({ console });
for (const arquivo of scripts) {
    vm.runInContext(ler(arquivo), contexto, { filename: arquivo });
}
const { conteudos, pasta } = vm.runInContext(
    '({ conteudos: [...CatalogoPadrao.criar().conteudos.values()], pasta: Conteudo.PASTA })',
    contexto
);

/* ---------- 2. Monta cada página ---------- */

const escapar = (texto) => String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Endereço limpo, como aparece no Google: quantixlab.com.br › calculadora › bhaskara */
const enderecoDe = (conteudo) => `${SITE}/${pasta}/${conteudo.id}`;

function blocoSeo(conteudo) {
    const titulo = escapar(conteudo.tituloDaPagina);
    const descricao = escapar(conteudo.descricaoDaPagina);
    const endereco = enderecoDe(conteudo);
    const dados = [
        {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: `Calculadora de ${conteudo.nome}`,
            url: endereco,
            description: conteudo.descricao,
            applicationCategory: 'EducationalApplication',
            operatingSystem: 'Qualquer navegador',
            inLanguage: 'pt-BR',
            isAccessibleForFree: true,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
            educationalLevel: conteudo.nomeDoNivel,
            publisher: { '@type': 'Organization', name: 'QuantixLab', url: `${SITE}/` },
        },
        {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'QuantixLab', item: `${SITE}/` },
                { '@type': 'ListItem', position: 2, name: conteudo.nomeDoNivel, item: `${SITE}/` },
                { '@type': 'ListItem', position: 3, name: conteudo.nome, item: endereco },
            ],
        },
    ];
    const perguntas = PERGUNTAS[conteudo.id] || [];
    if (perguntas.length) {
        dados.push({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: perguntas.map(([pergunta, resposta]) => ({
                '@type': 'Question',
                name: pergunta,
                acceptedAnswer: { '@type': 'Answer', text: resposta.replace(/<[^>]+>/g, '') },
            })),
        });
    }
    const json = JSON.stringify(dados, null, 4).replace(/</g, '\\u003c').replace(/\n/g, '\n    ');
    return `<!-- seo:inicio (gerado por ferramentas/gerar-paginas.js) -->
    <title>${titulo}</title>
    <meta name="description" content="${descricao}">
    <link rel="canonical" href="${endereco}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="QuantixLab">
    <meta property="og:title" content="${titulo}">
    <meta property="og:description" content="${descricao}">
    <meta property="og:url" content="${endereco}">
    <meta property="og:image" content="${SITE}/apple-touch-icon.png">
    <script type="application/ld+json">
    ${json}
    </script>
    <!-- seo:fim -->`;
}

function substituir(html, antes, depois) {
    if (!html.includes(antes)) throw new Error(`Não achei no index.html: ${antes}`);
    return html.replace(antes, depois);
}

/** Troca o que está dentro de um elemento (achado pela abertura dele), mantendo a abertura e o fechamento. */
function preencher(html, abertura, fechamento, conteudoNovo) {
    const inicio = html.indexOf(abertura);
    if (inicio < 0) throw new Error(`Não achei no index.html: ${abertura}`);
    const depoisDaAbertura = inicio + abertura.length;
    const fimDoElemento = html.indexOf(fechamento, depoisDaAbertura);
    return html.slice(0, depoisDaAbertura) + conteudoNovo + html.slice(fimDoElemento);
}

/** Calcula o exemplo de cada conteúdo (com os valores padrão), com o mesmo código do site. */
vm.runInContext(`
    globalThis.estatico = (id) => {
        const conteudo = CatalogoPadrao.criar().buscar(id);
        const valores = {};
        for (const campo of conteudo.campos) valores[campo.id] = campo.padrao;
        const rotulos = conteudo.rotulos(valores);
        const opcoes = conteudo.opcoes(valores);
        const campos = conteudo.campos
            .map((campo) => campo.paraHTML(valores[campo.id], rotulos[campo.id] ?? campo.rotulo, rotulos[campo.id] === null, opcoes[campo.id] ?? campo.opcoes))
            .join('') + (conteudo.dica ? '<p class="dica">' + conteudo.dica + '</p>' : '');
        let resultado = null;
        try { resultado = conteudo.calcular(valores); } catch (erro) { /* sem exemplo */ }
        const usados = conteudo.campos
            .filter((campo) => rotulos[campo.id] !== null && campo.padrao !== '')
            .map((campo) => {
                const lista = opcoes[campo.id] ?? campo.opcoes;
                const opcao = lista && lista.find(([valor]) => String(valor) === String(valores[campo.id]));
                return [rotulos[campo.id] ?? campo.rotulo, opcao ? opcao[1] : valores[campo.id]];
            });
        return {
            usados,
            campos,
            formulas: conteudo.formulas(valores),
            resposta: resultado ? resultado.resposta : '',
            passos: resultado ? resultado.explicacoes : [],
        };
    };
`, contexto);

/** Menu de conteúdos já escrito no HTML, igual ao que o JavaScript monta (links reais para o Google). */
function menu(atual, prefixo) {
    const filtros = [[0, 'Todos'], [1, 'Fund. I'], [2, 'Fund. II'], [3, 'Médio']]
        .map(([nivel, texto]) => `<button type="button" data-nivel="${nivel}" aria-pressed="${nivel === 0}">${texto}</button>`)
        .join('');
    let lista = '';
    for (const nivel of [1, 2, 3]) {
        const links = conteudos
            .filter((conteudo) => conteudo.nivel === nivel)
            .map((conteudo) => {
                const marca = conteudo === atual ? ' aria-current="page"' : '';
                return `<a href="${prefixo}${conteudo.id}" data-id="${conteudo.id}"${marca}>${conteudo.nome}</a>`;
            })
            .join('');
        if (links) lista += `<h3>${escapar(conteudos.find((conteudo) => conteudo.nivel === nivel).nomeDoNivel)}</h3><div class="lista">${links}</div>`;
    }
    return { filtros, lista };
}

/** Escreve no HTML o menu e, se houver, a calculadora com um exemplo resolvido. */
function preencherPainel(html, conteudo, prefixo) {
    const { filtros, lista } = menu(conteudo, prefixo);
    html = preencher(html, '<div class="filtros" id="filtros">', '</div>', filtros);
    html = preencher(html, '<nav id="qx-itens">', '</nav>', lista);

    const dados = conteudo ? vm.runInContext(`estatico(${JSON.stringify(conteudo.id)})`, contexto) : null;
    const formulas = dados && dados.formulas.length
        ? `<h3>Fórmulas</h3><ul>${dados.formulas.map((formula) => `<li>${formula}</li>`).join('')}</ul>`
        : '';
    html = html.replace(/<div id="formulas" class="formulas"( hidden)?>/, `<div id="formulas" class="formulas"${formulas ? '' : ' hidden'}>`);
    html = preencher(html, '<span class="etiqueta" id="nivel">', '</span>', conteudo ? escapar(conteudo.nomeDoNivel) : '');
    html = preencher(html, 'id="titulo">', '</h', conteudo ? escapar(conteudo.nome) : 'Calculadoras de matemática com passo a passo');
    html = preencher(html, '<p id="descricao">', '</p>', conteudo
        ? escapar(conteudo.descricao)
        : `${conteudos.length} calculadoras grátis, do 1º ano do fundamental ao 3º ano do ensino médio. Escolha um conteúdo na lista.`);
    html = preencher(html, `<div id="formulas" class="formulas"${formulas ? '' : ' hidden'}>`, '</div>', formulas);
    html = preencher(html, '<form id="formulario" autocomplete="off">', '</form>', dados ? dados.campos : '');
    html = preencher(html, '<div class="valor">', '</div>\n            </div>', dados ? dados.resposta : '');
    html = preencher(html, '<ol id="passos">', '</ol>', dados ? dados.passos.map((passo) => `<li>${passo}</li>`).join('') : '');
    return html;
}

/** Parte fixa da página (o JavaScript não mexe): explicação, exemplo resolvido e perguntas frequentes. */
function blocoSobre(conteudo) {
    const dados = vm.runInContext(`estatico(${JSON.stringify(conteudo.id)})`, contexto);
    const nome = escapar(conteudo.nome);
    // "Capital (R$): 1000; Tipo de juros: compostos; O que você quer calcular? valor com desconto"
    const valores = dados.usados
        .map(([rotulo, valor]) => {
            const texto = String(rotulo).replace(/\s*[=:]\s*$/, '');
            const separador = texto.endsWith('?') ? ' ' : ': ';
            return escapar(texto + separador + String(valor).replace(/^-/, '−'));
        })
        .join('; ');
    let html = `<div class="sobre">
                <h2>Como usar a calculadora de ${nome}</h2>
                <p>${escapar(conteudo.descricao)} Digite os valores nos campos acima: a resposta, as fórmulas e o passo a passo aparecem na hora, do jeito que se faz no caderno. É grátis e não precisa de cadastro.</p>`;
    if (dados.passos.length) {
        html += `
                <h3>Exemplo resolvido</h3>
                <p>${valores ? `Valores do exemplo: ${valores}.` : 'Com os valores de exemplo:'}</p>
                <ol class="exemplo">${dados.passos.map((passo) => `<li>${passo}</li>`).join('')}</ol>
                <p><strong>Resposta:</strong> ${dados.resposta}</p>`;
    }
    const perguntas = PERGUNTAS[conteudo.id] || [];
    if (perguntas.length) {
        html += `
                <h3>Perguntas frequentes</h3>${perguntas.map(([pergunta, resposta]) => `
                <h4>${escapar(pergunta)}</h4>
                <p>${resposta}</p>`).join('')}`;
    }
    return `${html}
            </div>`;
}

function pagina(conteudo) {
    let html = modelo.replace(/<!-- seo:inicio[\s\S]*?<!-- seo:fim -->/, blocoSeo(conteudo));
    if (html === modelo) throw new Error('O index.html precisa ter os comentários <!-- seo:inicio --> e <!-- seo:fim -->.');

    // Caminhos relativos passam a começar com ../ (links #, endereços completos e e-mails ficam iguais).
    html = html.replace(/\b(src|href)="(?![#/]|[a-z]+:)([^"]+)"/g, '$1="../$2"');
    // "Calculadoras" leva à página inicial, mas esta página não é ela.
    html = html.replace('<a href="../index.html" aria-current="page">', '<a href="../index.html">');
    html = substituir(html, '<body>', `<body data-conteudo="${conteudo.id}">`);
    // Nesta página, o título principal (h1) é o nome da calculadora; o logo vira texto.
    html = substituir(html, '<h1 class="logo" aria-label="QuantixLab">', '<p class="logo" aria-label="QuantixLab">');
    html = html.replace(/(<span class="logo-nome">[\s\S]*?<\/span><\/span>\s*)<\/h1>/, '$1</p>');
    html = html.replace(/<h2 id="titulo">([\s\S]*?)<\/h2>/, '<h1 id="titulo">$1</h1>');
    html = preencherPainel(html, conteudo, '');
    html = html.replace(/(<!-- sobre:inicio[^>]*-->)[\s\S]*?(\s*<!-- sobre:fim -->)/, `$1\n            ${blocoSobre(conteudo)}$2`);
    return `<!-- Página gerada por ferramentas/gerar-paginas.js a partir do index.html. Não edite à mão. -->\n${html}`;
}

/* ---------- 3. Grava as páginas e o sitemap ---------- */

// A página inicial também recebe o menu escrito no HTML (o resto do painel fica para o JavaScript).
fs.writeFileSync(path.join(RAIZ, 'index.html'), preencherPainel(modelo, null, `${pasta}/`));

const destino = path.join(RAIZ, pasta);
fs.rmSync(destino, { recursive: true, force: true });
fs.mkdirSync(destino);
for (const conteudo of conteudos) {
    fs.writeFileSync(path.join(destino, `${conteudo.id}.html`), pagina(conteudo));
}

// Endereços antigos (Catalogo.APELIDOS) viram páginas que levam para o endereço novo.
// O GitHub Pages não tem redirecionamento de verdade; o canonical avisa o Google do endereço certo.
const apelidos = vm.runInContext('Catalogo.APELIDOS', contexto);
for (const [antigo, novo] of Object.entries(apelidos)) {
    const conteudo = conteudos.find((item) => item.id === novo);
    const endereco = enderecoDe(conteudo);
    fs.writeFileSync(path.join(destino, `${antigo}.html`), `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8">
    <title>${escapar(conteudo.tituloDaPagina)}</title>
    <link rel="canonical" href="${endereco}">
    <meta name="robots" content="noindex">
    <meta http-equiv="refresh" content="0; url=${novo}">
    <script>location.replace('${novo}' + (location.protocol === 'file:' ? '.html' : ''));</script>
</head>
<body>
    <p>Esta calculadora mudou de endereço: <a href="${novo}">${escapar(conteudo.nome)}</a>.</p>
</body>
</html>
`);
}

const hoje = new Date().toISOString().slice(0, 10);
const entradas = [
    [`${SITE}/`, '1.0'],
    [`${SITE}/foto.html`, '0.8'],
    ...conteudos.map((conteudo) => [enderecoDe(conteudo), '0.9']),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Gerado por ferramentas/gerar-paginas.js -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entradas.map(([endereco, prioridade]) => `    <url>
        <loc>${endereco}</loc>
        <lastmod>${hoje}</lastmod>
        <priority>${prioridade}</priority>
    </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(RAIZ, 'sitemap.xml'), sitemap);

console.log(`${conteudos.length} páginas geradas em ${pasta}/ e sitemap.xml atualizado.`);
