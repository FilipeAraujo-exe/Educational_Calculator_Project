/**
 * Perguntas frequentes de cada calculadora, mostradas no fim da página própria dela
 * (seção "Perguntas frequentes") e enviadas ao Google como dados estruturados (FAQPage).
 *
 * Usado só por ferramentas/gerar-paginas.js: não é carregado no site.
 * Chave: o id do conteúdo. Valor: lista de [pergunta, resposta] (a resposta pode ter HTML simples).
 * Para acrescentar perguntas, escreva aqui e rode: node ferramentas/gerar-paginas.js
 */
module.exports = {
    'funcao-1-grau': [
        ['O que é uma função do 1º grau?',
            'É uma função da forma f(x) = ax + b, com a ≠ 0. Também é chamada de função afim. O gráfico é sempre uma reta.'],
        ['Como encontrar o zero (raiz) da função do 1º grau?',
            'Iguale a função a zero e isole o x: ax + b = 0, então x = −b ÷ a. Por exemplo, em f(x) = 2x − 4, o zero é x = 4 ÷ 2 = 2.'],
        ['Como saber se a função do 1º grau é crescente ou decrescente?',
            'Olhe o coeficiente a (o número que multiplica o x): se a > 0, a função é crescente; se a < 0, é decrescente. Se a = 0, a função é constante.'],
        ['O que significam os coeficientes a e b?',
            'O a é o coeficiente angular: diz quanto f(x) muda quando x aumenta 1. O b é o coeficiente linear: é o ponto onde a reta corta o eixo y, (0; b).'],
    ],
    'funcao-2-grau': [
        ['O que é uma função do 2º grau?',
            'É uma função da forma f(x) = ax² + bx + c, com a ≠ 0. Também é chamada de função quadrática. O gráfico é uma parábola.'],
        ['Como calcular o vértice da parábola?',
            'Use x<sub>v</sub> = −b ÷ 2a e y<sub>v</sub> = −Δ ÷ 4a, com Δ = b² − 4ac. Em f(x) = x² − 4x + 3, o vértice é V(2; −1).'],
        ['Quando a função do 2º grau tem valor máximo ou mínimo?',
            'Se a > 0, a parábola tem a concavidade para cima e o vértice é o ponto de mínimo. Se a < 0, a concavidade é para baixo e o vértice é o ponto de máximo.'],
        ['Quantos zeros a função do 2º grau pode ter?',
            'Depende do Δ: se Δ > 0, dois zeros reais diferentes; se Δ = 0, um zero (duplo); se Δ < 0, nenhum zero real (a parábola não toca o eixo x).'],
    ],
    bhaskara: [
        ['Qual é a fórmula de Bhaskara?',
            'x = (−b ± √Δ) ÷ 2a, com Δ = b² − 4ac. Ela resolve qualquer equação do 2º grau ax² + bx + c = 0.'],
        ['O que acontece quando o delta é negativo?',
            'Se Δ < 0, a equação não tem raízes reais, porque não existe raiz quadrada real de número negativo. A calculadora mostra as raízes complexas.'],
        ['Como resolver uma equação do 2º grau incompleta?',
            'Sem o c (ax² + bx = 0), coloque o x em evidência: x(ax + b) = 0, então x = 0 ou x = −b ÷ a. Sem o b (ax² + c = 0), isole o x²: x² = −c ÷ a e tire a raiz, com ±.'],
    ],
    'equacao-1-grau': [
        ['Como resolver uma equação do 1º grau?',
            'Junte os termos com x de um lado e os números do outro, trocando o sinal ao passar de lado. Depois divida pelo número que acompanha o x. Exemplo: 2x + 3 = 11 → 2x = 8 → x = 4.'],
        ['E se a equação tiver parênteses?',
            'Primeiro aplique a distributiva para tirar os parênteses: 5(x + 3) = 5x + 15. Depois resolva normalmente.'],
        ['Como conferir se a resposta está certa?',
            'Substitua o valor encontrado no lugar do x na equação original. Se os dois lados derem o mesmo número, a resposta está certa.'],
    ],
    porcentagem: [
        ['Como calcular a porcentagem de um valor?',
            'Multiplique o valor pela porcentagem e divida por 100. Exemplo: 20% de 250 = 250 × 20 ÷ 100 = 50.'],
        ['Como calcular um desconto?',
            'Multiplique o valor por (1 − desconto ÷ 100). Exemplo: 250 com 20% de desconto = 250 × 0,8 = 200.'],
        ['Como calcular a variação percentual?',
            'Faça (valor final − valor inicial) ÷ valor inicial × 100. Exemplo: de 50 para 60, a variação é 10 ÷ 50 × 100 = 20% de aumento.'],
    ],
    'regra-de-tres': [
        ['Como fazer regra de três simples?',
            'Monte a proporção a/b = c/x e multiplique cruzado: a · x = b · c, então x = b · c ÷ a.'],
        ['Qual a diferença entre grandezas diretas e inversas?',
            'Nas diretamente proporcionais, quando uma aumenta a outra também aumenta (mais produtos, mais custo). Nas inversamente proporcionais, quando uma aumenta a outra diminui (mais operários, menos dias).'],
        ['Como resolver regra de três inversa?',
            'Inverta uma das razões antes de multiplicar cruzado, ou use a · b = c · x, então x = a · b ÷ c.'],
    ],
    fracoes: [
        ['Como somar frações com denominadores diferentes?',
            'Ache um denominador comum (o MMC dos denominadores), transforme as frações e some os numeradores. Exemplo: 3/4 + 5/6 = 9/12 + 10/12 = 19/12.'],
        ['Como multiplicar frações?',
            'Multiplique numerador com numerador e denominador com denominador, e simplifique: 2/3 × 3/5 = 6/15 = 2/5.'],
        ['Como dividir frações?',
            'Mantenha a primeira fração e multiplique pelo inverso da segunda: 2/3 ÷ 4/5 = 2/3 × 5/4 = 10/12 = 5/6.'],
    ],
    'mmc-mdc': [
        ['Qual a diferença entre MMC e MDC?',
            'O MMC (mínimo múltiplo comum) é o menor número que é múltiplo de todos. O MDC (máximo divisor comum) é o maior número que divide todos.'],
        ['Como calcular o MMC?',
            'Fatore os números em primos e multiplique todos os fatores, cada um com o maior expoente que aparece. Exemplo: MMC(12, 18) = 2² × 3² = 36.'],
        ['Para que serve o MMC?',
            'Para somar e subtrair frações com denominadores diferentes e para resolver problemas de coisas que se repetem e voltam a coincidir.'],
    ],
    pitagoras: [
        ['Qual é a fórmula do Teorema de Pitágoras?',
            'Em um triângulo retângulo, a² = b² + c², em que a é a hipotenusa (o lado oposto ao ângulo reto) e b e c são os catetos.'],
        ['Como calcular a hipotenusa?',
            'Some os quadrados dos catetos e tire a raiz: a = √(b² + c²). Com catetos 3 e 4, a hipotenusa é √25 = 5.'],
        ['Como calcular um cateto?',
            'Subtraia o quadrado do outro cateto do quadrado da hipotenusa e tire a raiz: b = √(a² − c²).'],
    ],
    juros: [
        ['Qual a diferença entre juros simples e compostos?',
            'No simples, os juros de cada período são calculados só sobre o capital inicial: J = C · i · t. No composto, os juros entram no cálculo do período seguinte (juros sobre juros): M = C · (1 + i)<sup>t</sup>.'],
        ['A taxa e o tempo precisam estar na mesma unidade?',
            'Sim. Se a taxa é ao mês, o tempo deve estar em meses; se é ao ano, em anos.'],
        ['Como calcular o montante?',
            'O montante é o capital mais os juros: M = C + J.'],
    ],
    sistema: [
        ['Como resolver um sistema de equações 2×2?',
            'Pelos métodos da substituição, da adição ou pela regra de Cramer (determinantes). A calculadora mostra a regra de Cramer passo a passo.'],
        ['Quando o sistema não tem solução?',
            'Quando o determinante principal D é zero e Dx ou Dy não é zero: as retas são paralelas e não se cruzam (sistema impossível).'],
    ],
    estatistica: [
        ['Como calcular a média?',
            'Some todos os valores e divida pela quantidade de valores.'],
        ['Como encontrar a mediana?',
            'Coloque os valores em ordem. Com quantidade ímpar, a mediana é o do meio; com quantidade par, é a média dos dois do meio.'],
        ['O que é a moda?',
            'É o valor que mais se repete. Pode haver mais de uma moda, ou nenhuma.'],
    ],
};
