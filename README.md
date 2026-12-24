# QuantixLab

**Laboratório de matemática gratuito para alunos e professores**, do 1º ano do Ensino Fundamental ao 3º ano do Ensino Médio.

O aluno escolhe o conteúdo, digita os números e vê a resposta com a **conta montada, as fórmulas, os gráficos e o passo a passo**, do jeito que se faz no caderno. Também dá para **tirar uma foto da questão** (ou enviar um arquivo) e o site lê a conta e resolve.

- 44 calculadoras, separadas em Fundamental I, Fundamental II e Ensino Médio
- Passo a passo em dois modos: **Só a conta** e **Explicação detalhada**
- Gráficos com zoom (pinça, botões e Ctrl + roda) e tela cheia
- Resolver por foto: scanner com moldura, recorte e leitura caractere por caractere
- Funciona no computador e no celular, sem cadastro, sem anúncios e sem coletar dados
- Feito só com HTML, CSS e JavaScript puro: não precisa instalar nada para abrir

---

## Como abrir

**Jeito mais simples:** dê dois cliques no `index.html`. O site abre no navegador e as calculadoras funcionam até sem internet.

**Com servidor local** (para testar no celular, pela mesma rede Wi-Fi): dê dois cliques em `Abrir site local.bat`. Ele mostra os endereços para abrir no computador e no celular. Veja [docs/08-testar-e-publicar.md](docs/08-testar-e-publicar.md).

---

## Documentação

| Arquivo | Para quem | O que tem |
|---|---|---|
| [01 · Manual do usuário](docs/01-manual-do-usuario.md) | alunos e professores | como usar cada parte do site |
| [02 · Lista de calculadoras](docs/02-lista-de-calculadoras.md) | todos | as 44 calculadoras, com o que cada uma faz |
| [03 · Arquitetura do código](docs/03-arquitetura.md) | quem vai mexer no código | pastas, classes e como as partes se ligam |
| [04 · Como criar uma calculadora](docs/04-como-criar-uma-calculadora.md) | quem vai mexer no código | passo a passo com exemplo completo |
| [05 · Leitura por foto](docs/05-leitura-por-foto.md) | quem vai mexer no código | câmera, recorte, leitura e interpretação da questão |
| [06 · Gráficos](docs/06-graficos.md) | quem vai mexer no código | como o gráfico desenha, o zoom e a tela cheia |
| [07 · Visual e celular](docs/07-visual-e-celular.md) | quem vai mexer no visual | cores, fontes, menu do celular, zoom da página |
| [08 · Testar e publicar](docs/08-testar-e-publicar.md) | quem vai publicar | servidor local, https, Netlify e Play Store |

---

## Estrutura das pastas

```
projeto Calculadora/
├── index.html              página das calculadoras
├── foto.html               página "Resolver por foto ou arquivo"
├── css/estilo.css          todo o visual do site
├── js/
│   ├── utilitarios/        ferramentas: ler números, formatar, contas armadas
│   ├── nucleo/             classes base: Conteudo, Campo, Resultado, Catalogo…
│   ├── visual/             gráficos e desenhos (SVG)
│   ├── conteudos/          as 44 calculadoras (fundamental1, fundamental2, medio)
│   ├── leitura/            foto, câmera, scanner e interpretação da questão
│   ├── interface/          liga tudo na página (Aplicacao, PaginaFoto…)
│   ├── CatalogoPadrao.js   lista de calculadoras, na ordem do menu
│   └── main.js             começa a página principal
├── calculadora/           uma página por calculadora, para o Google (gerada, não editar)
├── ferramentas/            gerar-paginas.js (páginas e sitemap) e gerar-icones.js
├── favicon.svg …           ícone do site (também em PNG)
├── docs/                   esta documentação
├── servidor-local.js       servidor para testar (só na cópia local, fora do GitHub)
├── Abrir site local.bat    liga o servidor com dois cliques (Windows, só na cópia local)
├── LICENSE.txt             licença de uso
└── README.md               este arquivo
```

---

## Tecnologias

- **HTML, CSS e JavaScript puro**, com orientação a objetos (classes). Sem frameworks e sem etapa de compilação.
- Scripts comuns (`<script src>`), sem módulos: assim o site também abre direto do arquivo, sem servidor.
- **Tesseract.js** (leitura de texto das fotos) e **PDF.js** (leitura de PDF), ambos gratuitos e de código aberto. São baixados da internet só quando o aluno usa a página de foto pela primeira vez.

---

## Licença

© 2026 QuantixLab · Criado por Filipe Araujo. Site gratuito, sob a licença **Creative Commons BY-NC-SA 4.0**: qualquer pessoa pode usar, compartilhar e adaptar dando o crédito, mas **não pode vender** nem cobrar por ele, e as adaptações precisam manter a mesma licença. Detalhes em [LICENSE.txt](LICENSE.txt).
