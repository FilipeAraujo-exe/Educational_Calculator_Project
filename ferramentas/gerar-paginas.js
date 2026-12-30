/**
 * Gera uma página própria para cada calculadora (calculadora/<id>.html) e o sitemap.xml.
 *
 * Por quê: o Google mostra páginas, não partes de página. Com uma página por calculadora,
 * cada uma tem endereço, título e descrição próprios, e pode aparecer sozinha numa busca
 * como "calculadora de função do 1º grau".
 *
 * Cada página é uma cópia do matematica.html (o modelo) com:
 *   - os caminhos de css/, js/ e imagens começando com ../ (a página fica dentro da pasta);
 *   - o trecho entre <!-- seo:inicio --> e <!-- seo:fim --> trocado pelo título, descrição,
 *     endereço e dados para o Google daquela calculadora;
 *   - o nome da calculadora como título principal (h1);
 *   - o menu, o formulário (com os campos vazios) e as fórmulas já escritos no HTML,
 *     para o Google e as IAs lerem a página mesmo sem rodar o JavaScript.
 * O matematica.html também recebe o menu escrito no HTML (com links para essas páginas).
 * A página inicial (index.html) é escrita à mão; daqui ela só recebe a contagem de calculadoras.
 *
 * Rode de novo sempre que mudar o matematica.html ou criar, renomear ou descrever um conteúdo:
 *     node ferramentas/gerar-paginas.js
 * Não edite os arquivos da pasta calculadora/ à mão: eles são apagados e refeitos aqui.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SITE = 'https://quantixlab.com.br';
const RAIZ = path.join(__dirname, '..');
const ler = (arquivo) => fs.readFileSync(path.join(RAIZ, arquivo), 'utf8');

/* ---------- 1. Carrega os conteúdos com o mesmo código do site ---------- */

const modelo = ler('matematica.html');
const scripts = [...modelo.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)]
    .map((achado) => achado[1])
    .filter((arquivo) => /^js\/(utilitarios|nucleo|visual|conteudos)\//.test(arquivo) || arquivo === 'js/CatalogoPadrao.js');

const contexto = vm.createContext({ console });
for (const arquivo of scripts) {
    vm.runInContext(ler(arquivo), contexto, { filename: arquivo });
}
const { conteudos, pasta, areas } = vm.runInContext(
    '({ conteudos: [...CatalogoPadrao.criar().conteudos.values()], pasta: Conteudo.PASTA, areas: Area.TODAS })',
    contexto
);
const areaDe = (id) => areas.find((area) => area.id === id) || areas[0];
/** Endereço limpo da página de uma matéria: /matematica, /fisica, /quimica. */
const enderecoDaArea = (area) => `${SITE}/${area.pagina.replace(/\.html$/, '')}`;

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
            educationalLevel: conteudo.etapa,
            publisher: { '@type': 'Organization', name: 'QuantixLab', url: `${SITE}/` },
        },
        {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'QuantixLab', item: `${SITE}/` },
                { '@type': 'ListItem', position: 2, name: conteudo.area === 'matematica' ? conteudo.nomeDoNivel : conteudo.materia.nome, item: enderecoDaArea(conteudo.materia) },
                { '@type': 'ListItem', position: 3, name: conteudo.nome, item: endereco },
            ],
        },
    ];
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
    if (!html.includes(antes)) throw new Error(`Não achei no matematica.html: ${antes}`);
    return html.replace(antes, depois);
}

/** Troca o que está dentro de um elemento (achado pela abertura dele), mantendo a abertura e o fechamento. */
function preencher(html, abertura, fechamento, conteudoNovo) {
    const inicio = html.indexOf(abertura);
    if (inicio < 0) throw new Error(`Não achei no matematica.html: ${abertura}`);
    const depoisDaAbertura = inicio + abertura.length;
    const fimDoElemento = html.indexOf(fechamento, depoisDaAbertura);
    return html.slice(0, depoisDaAbertura) + conteudoNovo + html.slice(fimDoElemento);
}

/** Formulário e fórmulas de cada conteúdo (campos vazios), com o mesmo código do site. */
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
function menu(atual, prefixo, area) {
    const filtros = area.filtros
        .map(([nivel, texto]) => `<button type="button" data-nivel="${nivel}" aria-pressed="${nivel === 0}">${texto}</button>`)
        .join('');
    let lista = '';
    for (const nivel of Object.keys(area.niveis).map(Number)) {
        const links = conteudos
            .filter((conteudo) => conteudo.area === area.id && conteudo.nivel === nivel)
            .map((conteudo) => {
                const marca = conteudo === atual ? ' aria-current="page"' : '';
                return `<a href="${prefixo}${conteudo.id}" data-id="${conteudo.id}"${marca}>${conteudo.nome}</a>`;
            })
            .join('');
        if (links) lista += `<h3>${escapar(area.niveis[nivel])}</h3><div class="lista">${links}</div>`;
    }
    return { filtros, lista };
}

/** Escreve no HTML o menu e, se houver, a calculadora com os campos vazios. */
function preencherPainel(html, conteudo, prefixo, area = conteudo ? areaDe(conteudo.area) : areas[0]) {
    const { filtros, lista } = menu(conteudo, prefixo, area);
    html = html.replace(/<div class="filtros" id="filtros"( hidden)?>/, `<div class="filtros" id="filtros"${filtros ? '' : ' hidden'}>`);
    html = preencher(html, `<div class="filtros" id="filtros"${filtros ? '' : ' hidden'}>`, '</div>', filtros);
    html = preencher(html, '<nav id="qx-itens">', '</nav>', lista);

    // Sem calculadora (páginas das matérias): o painel só convida a escolher um conteúdo na lista.
    html = html.replace(/<section id="painel"( class="sem-conteudo")?/, conteudo ? '<section id="painel"' : '<section id="painel" class="sem-conteudo"');
    const dados = conteudo ? vm.runInContext(`estatico(${JSON.stringify(conteudo.id)})`, contexto) : null;
    const formulas = dados && dados.formulas.length
        ? `<h3>Fórmulas</h3><ul>${dados.formulas.map((formula) => `<li>${formula}</li>`).join('')}</ul>`
        : '';
    html = html.replace(/<div id="formulas" class="formulas"( hidden)?>/, `<div id="formulas" class="formulas"${formulas ? '' : ' hidden'}>`);
    html = preencher(html, '<span class="etiqueta" id="nivel">', '</span>', conteudo ? escapar(conteudo.nomeDoNivel) : '');
    const daArea = conteudos.filter((item) => item.area === area.id);
    html = preencher(html, 'id="titulo">', '</h', conteudo ? escapar(conteudo.nome) : `Calculadoras de ${area.nome.toLowerCase()} com passo a passo`);
    html = preencher(html, '<p id="descricao">', '</p>', conteudo
        ? escapar(conteudo.descricao)
        : area.id === 'matematica'
            ? `${daArea.length} calculadoras grátis, do 1º ano do fundamental ao 3º ano do ensino médio. Escolha um conteúdo na lista.`
            : `${daArea.length} calculadoras grátis de ${area.nome.toLowerCase()} do ensino médio. Escolha um conteúdo na lista.`);
    html = preencher(html, `<div id="formulas" class="formulas"${formulas ? '' : ' hidden'}>`, '</div>', formulas);
    html = preencher(html, '<form id="formulario" autocomplete="off">', '</form>', dados ? dados.campos : '');
    html = preencher(html, '<div class="valor">', '</div>\n            </div>', dados ? dados.resposta : '');
    html = preencher(html, '<ol id="passos">', '</ol>', dados ? dados.passos.map((passo) => `<li>${passo}</li>`).join('') : '');
    return html;
}

/** Marca no hub a matéria da página, troca o texto do cabeçalho e diz a matéria no <body>. */
function vestirArea(html, area) {
    html = html.replace(/(<a class="hub-materia" data-area="\w+" href="[^"]+") aria-current="page"/g, '$1');
    html = html.replace(new RegExp(`(<a class="hub-materia" data-area="${area.id}" href="[^"]+")`), '$1 aria-current="page"');
    html = preencher(html, '<p id="apresentacao">', '</p>', `\n                ${escapar(area.apresentacao)}\n            `);
    return html.replace(/<body( data-area="\w+")?/, area.id === 'matematica' ? '<body' : `<body data-area="${area.id}"`);
}

function pagina(conteudo) {
    let html = modelo.replace(/<!-- seo:inicio[\s\S]*?<!-- seo:fim -->/, blocoSeo(conteudo));
    if (html === modelo) throw new Error('O matematica.html precisa ter os comentários <!-- seo:inicio --> e <!-- seo:fim -->.');

    // Caminhos relativos passam a começar com ../ (links #, endereços completos e e-mails ficam iguais).
    html = html.replace(/\b(src|href)="(?![#/]|[a-z]+:)([^"]+)"/g, '$1="../$2"');
    html = vestirArea(html, areaDe(conteudo.area));
    html = html.replace(/<body([^>]*)>/, `<body$1 data-conteudo="${conteudo.id}">`);
    // Nesta página, o título principal (h1) é o nome da calculadora; o logo vira texto.
    html = substituir(html, '<h1 class="logo" aria-label="QuantixLab">', '<p class="logo" aria-label="QuantixLab">');
    html = html.replace(/(<span class="logo-nome">[\s\S]*?<\/span><\/span>\s*)<\/h1>/, '$1</p>');
    html = html.replace(/<h2 id="titulo">([\s\S]*?)<\/h2>/, '<h1 id="titulo">$1</h1>');
    html = preencherPainel(html, conteudo, '');
    return `<!-- Página gerada por ferramentas/gerar-paginas.js a partir do matematica.html. Não edite à mão. -->\n${html}`;
}

/* ---------- 3. Grava as páginas e o sitemap ---------- */

// A página da Matemática (o próprio modelo) também recebe o menu escrito no HTML.
fs.writeFileSync(path.join(RAIZ, 'matematica.html'), preencherPainel(modelo, null, `${pasta}/`, areas[0]));

// Páginas de Física e Química: cópias do matematica.html com a matéria, o texto e o menu delas.
for (const area of areas.filter((item) => item.pagina !== 'matematica.html')) {
    const endereco = enderecoDaArea(area);
    const seo = `<!-- seo:inicio (gerado por ferramentas/gerar-paginas.js) -->
    <title>${escapar(area.titulo)}</title>
    <meta name="description" content="${escapar(area.descricao)}">
    <link rel="canonical" href="${endereco}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="QuantixLab">
    <meta property="og:title" content="${escapar(area.titulo)}">
    <meta property="og:description" content="${escapar(area.descricao)}">
    <meta property="og:url" content="${endereco}">
    <meta property="og:image" content="${SITE}/apple-touch-icon.png">
    <!-- seo:fim -->`;
    let html = modelo.replace(/<!-- seo:inicio[\s\S]*?<!-- seo:fim -->/, seo);
    html = vestirArea(html, area);
    html = preencherPainel(html, null, `${pasta}/`, area);
    fs.writeFileSync(path.join(RAIZ, area.pagina), `<!-- Página gerada por ferramentas/gerar-paginas.js a partir do matematica.html. Não edite à mão. -->\n${html}`);
}

// Página inicial (escrita à mão): só atualiza a quantidade de calculadoras de cada matéria.
let inicio = ler('index.html');
for (const area of areas) {
    const total = conteudos.filter((conteudo) => conteudo.area === area.id).length;
    inicio = inicio.replace(new RegExp(`(<span data-contagem="${area.id}">)\\d*(</span>)`), `$1${total}$2`);
}
fs.writeFileSync(path.join(RAIZ, 'index.html'), inicio);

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
    ...areas.map((area) => [enderecoDaArea(area), '1.0']),
    [`${SITE}/foto.html`, '0.8'],
    [`${SITE}/graficos`, '0.9'],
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
