# Como criar uma calculadora nova

Este guia cria, do zero, uma calculadora de **Velocidade média** (v = d ÷ t) para o Fundamental II. O mesmo caminho serve para qualquer conteúdo.

**Resumo dos 5 passos:**

1. Criar a classe em `js/conteudos/<módulo>/`
2. Escrever as fórmulas em `BibliotecaFormulas`
3. Registrar no `CatalogoPadrao`
4. Colocar o `<script>` no `matematica.html`, no `foto.html` **e** no `index.html` (a página inicial)
5. Gerar a página própria dela: `node ferramentas/gerar-paginas.js`
5. Testar

---

## Passo 1 · Criar a classe

Crie o arquivo `js/conteudos/fundamental2/VelocidadeMedia.js`:

```js
/**
 * Velocidade média: v = distância ÷ tempo.
 */
class VelocidadeMedia extends Conteudo {
    constructor() {
        super({
            id: 'velocidade-media',          // endereço: calculadora/velocidade-media
            nivel: 2,                        // 1 = Fund. I, 2 = Fund. II, 3 = Médio
            nome: 'Velocidade média',
            descricao: 'Calcule a velocidade média a partir da distância percorrida e do tempo gasto.',
            campos: [
                Campo.numero('d', 'Distância (km)', '150', { positivo: true }),
                Campo.numero('t', 'Tempo (h)', '2', { positivo: true }),
            ],
            dica: 'Pode usar vírgula: 1,5 hora é uma hora e meia.',
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const d = Leitor.numero(valores.d, 'Distância (km)');
        const t = Leitor.numero(valores.t, 'Tempo (h)');
        if (t <= 0) throw new ErroEntrada('O tempo precisa ser maior que zero.');

        const v = d / t;
        return new Resultado(`Velocidade média: <mark>${f(v)} km/h</mark>`)
            .passo('A velocidade média é a distância dividida pelo tempo: v = d ÷ t')
            .passo(`Substituindo: v = ${f(d)} ÷ ${f(t)} ${Formatador.igualOuAprox(v)} km/h`)
            .passo(`Em metros por segundo: ${f(v)} ÷ 3,6 ${Formatador.igualOuAprox(v / 3.6)} m/s`);
    }
}
```

**O que cada parte faz:**

| Parte | Explicação |
|---|---|
| `id` | Nome único, sem espaço nem acento. Vira o endereço `#velocidade-media` e a chave das fórmulas. |
| `nivel` | Em qual módulo do menu aparece. |
| `campos` | Os campos do formulário. `Campo.numero(id, rótulo, valor inicial, extras)`. `positivo: true` abre o teclado numérico no celular (use só quando o número nunca for negativo). |
| `dica` | Frase pequena abaixo dos campos (opcional). |
| `Leitor.numero(valor, rótulo)` | Lê o que foi digitado (aceita `2,5`, `1.500`, `3/4`). Se estiver vazio ou errado, mostra "Preencha “Distância (km)” com um número." |
| `ErroEntrada` | Para mensagens de erro próprias. Aparece como dica vermelha. A mensagem é texto puro: a tela escapa tudo (pode citar o que o aluno digitou sem perigo). |
| `Resultado(resposta)` | A resposta em destaque. Use `<mark>` no valor final. |
| `.passo(texto)` | Cada passo da resolução. No modo **Só a conta**, o site tira as palavras e deixa só o que tem `=`, `≅` ou `→`. |
| `Formatador.numero(n)` | Número com vírgula e até 4 casas. |
| `Formatador.igualOuAprox(n)` | `= 75` quando é exato, `≅ 20,8333` quando arredondou. |

### Recursos opcionais

**Lista de opções que muda os rótulos:**

```js
campos: [
    Campo.selecao('modo', 'O que você quer calcular?', [
        ['v', 'a velocidade'],
        ['d', 'a distância'],
    ], 'v'),
    Campo.numero('a', 'Distância (km)', '150'),
    Campo.numero('b', 'Tempo (h)', '2'),
],

rotulos(valores) {
    // Devolva o rótulo novo de cada campo, ou null para esconder o campo.
    return valores.modo === 'v'
        ? { a: 'Distância (km)', b: 'Tempo (h)' }
        : { a: 'Velocidade (km/h)', b: 'Tempo (h)' };
}
```

**Gráfico:** `.comGrafico({ intervaloX, funcoes, pontos })`. Veja [06-graficos.md](06-graficos.md).

**Desenho:** `.comFigura(svg)`, com as funções de `Desenhos` (`Desenhos.figura`, `Desenhos.solido`…).

**Conta armada:** `ContaArmada.adicao(a, b)` e as outras devolvem o bloco HTML para colocar num passo.

**Passo que só aparece na explicação detalhada:** `.passo('Lembre: …', null)`.

**Passo com uma conta diferente do texto:** `.passo('Explicação longa…', 'x = 10 ÷ 2 = 5')`.

---

## Passo 2 · Fórmulas

Em `js/nucleo/BibliotecaFormulas.js`, dentro do `MAPA`, acrescente uma entrada com o mesmo `id`:

```js
'velocidade-media': [
    `v = ${fr('d', 't')}`,
    'Para passar de km/h para m/s, divida por 3,6',
],
```

`fr(cima, baixo)` desenha uma fração empilhada. Se as fórmulas mudarem conforme uma opção, use o formato `{ campo: 'modo', opcoes: { v: [...], d: [...] } }`.

---

## Passo 3 · Registrar no catálogo

Em `js/CatalogoPadrao.js`, acrescente a classe **na posição em que ela deve aparecer no menu**:

```js
            // Fundamental II
            ...
            new Imc(),
            new VelocidadeMedia(),
```

---

## Passo 4 · Carregar o arquivo nas duas páginas

No `matematica.html`, no `foto.html` **e** no `index.html`, junto dos outros conteúdos do Fundamental II e **antes** do `CatalogoPadrao.js`:

```html
<script src="js/conteudos/fundamental2/VelocidadeMedia.js"></script>
```

> Esquecer o `foto.html` deixa a página de foto em branco com o erro "VelocidadeMedia is not defined", porque as duas páginas usam o mesmo catálogo.

---

## Passo 5 · Gerar a página própria (para o Google)

Na pasta do projeto, rode:

```powershell
node ferramentas/gerar-paginas.js
```

Ele cria `calculadora/<id>.html`, com título e descrição próprios para o Google, e atualiza o `sitemap.xml`. O título é `Calculadora de <nome> com passo a passo | QuantixLab` e a descrição sai da `descricao` da classe: escreva-a com as palavras que as pessoas pesquisam. Rode de novo sempre que mudar o `matematica.html` ou o nome ou a descrição de uma calculadora. Não edite a pasta `calculadora/` à mão.

## Passo 6 · Testar

1. Rode o gerador e abra `calculadora/velocidade-media.html`.
2. Confira a resposta com os valores iniciais (150 km em 2 h = 75 km/h).
3. Teste um campo vazio, texto no lugar de número, zero e número negativo: deve aparecer uma dica, nunca uma tela quebrada.
4. Troque entre **Só a conta** e **Explicação detalhada**.
5. Abra no celular (ou com a tela estreita, F12 → modo celular) e veja se nada vaza para o lado.
6. Procure pelo nome na busca do menu.

---

## Bônus · Entender a questão pela foto

Para a página de foto reconhecer o novo conteúdo:
1. Crie um detector em `js/leitura/InterpretadorQuestao.js` (um método `static` que recebe a linha e devolve `{ id, valores, tipo, lido }` ou `null`).
2. Coloque o nome dele na lista `DETECTORES`.

Veja os detectores que já existem, como `porcentagem(linha)`, que é o mais simples.
