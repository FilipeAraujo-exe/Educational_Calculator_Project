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
 *   - o nome e a descrição da calculadora já escritos no HTML (o Google lê mesmo sem JavaScript).
 *
 * Rode de novo sempre que mudar o index.html ou criar, renomear ou descrever um conteúdo:
 *     node ferramentas/gerar-paginas.js
 * Não edite os arquivos da pasta calculadora/ à mão: eles são apagados e refeitos aqui.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SITE = 'https://quantixlab.netlify.app';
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

/** Endereço limpo, como aparece no Google: quantixlab.netlify.app › calculadora › bhaskara */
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

function pagina(conteudo) {
    let html = modelo.replace(/<!-- seo:inicio[\s\S]*?<!-- seo:fim -->/, blocoSeo(conteudo));
    if (html === modelo) throw new Error('O index.html precisa ter os comentários <!-- seo:inicio --> e <!-- seo:fim -->.');

    // Caminhos relativos passam a começar com ../ (links #, endereços completos e e-mails ficam iguais).
    html = html.replace(/\b(src|href)="(?![#/]|[a-z]+:)([^"]+)"/g, '$1="../$2"');
    // "Calculadoras" leva à página inicial, mas esta página não é ela.
    html = html.replace('<a href="../index.html" aria-current="page">', '<a href="../index.html">');
    html = substituir(html, '<body>', `<body data-conteudo="${conteudo.id}">`);
    html = substituir(html, '<span class="etiqueta" id="nivel"></span>', `<span class="etiqueta" id="nivel">${escapar(conteudo.nomeDoNivel)}</span>`);
    html = substituir(html, '<h2 id="titulo">Carregando…</h2>', `<h2 id="titulo">${escapar(conteudo.nome)}</h2>`);
    html = substituir(html, '<p id="descricao"></p>', `<p id="descricao">${escapar(conteudo.descricao)}</p>`);
    return `<!-- Página gerada por ferramentas/gerar-paginas.js a partir do index.html. Não edite à mão. -->\n${html}`;
}

/* ---------- 3. Grava as páginas e o sitemap ---------- */

const destino = path.join(RAIZ, pasta);
fs.rmSync(destino, { recursive: true, force: true });
fs.mkdirSync(destino);
for (const conteudo of conteudos) {
    fs.writeFileSync(path.join(destino, `${conteudo.id}.html`), pagina(conteudo));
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
