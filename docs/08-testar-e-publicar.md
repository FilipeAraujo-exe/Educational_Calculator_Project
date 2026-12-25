# Testar e publicar

---

## 1. Abrir no computador

**Dois cliques no `index.html`.** Tudo funciona, menos a câmera ao vivo, que precisa de `localhost` ou https. A leitura de fotos precisa de internet na primeira vez.

---

## 2. Servidor local (testar no celular)

Precisa do **Node.js** instalado (nodejs.org).

> `servidor-local.js` e `Abrir site local.bat` ficam **só na cópia do seu computador**: o `.gitignore` deixa os dois fora do GitHub e, por isso, fora do site publicado.

1. Dê dois cliques em **`Abrir site local.bat`**. Ele abre `http://localhost:8080` no navegador e deixa uma janela preta aberta (o servidor).
2. A janela mostra os endereços, por exemplo:
   ```
   Neste computador:  http://localhost:8080
   No celular (mesmo Wi-Fi):  http://192.168.1.206:8080
   ```
3. No celular, **conectado ao mesmo Wi-Fi**, abra o endereço "No celular".
4. Para parar, feche a janela preta (ou Ctrl + C).

O servidor (`servidor-local.js`):
- só entrega os arquivos da pasta do projeto;
- bloqueia tentativas de sair da pasta;
- manda o navegador sempre buscar a versão mais nova (`no-cache`).

Pelo terminal: `node servidor-local.js`. Para usar outras portas, defina as variáveis de ambiente `PORTA` e `PORTA_HTTPS`.

### Câmera no celular: link https

O celular só deixa um site usar a **câmera ao vivo** em **https**. Pelo link `http://…:8080`, o botão "Tirar foto" abre o aplicativo da câmera em vez da câmera dentro da página.

Para testar a câmera ao vivo localmente:

1. Crie um certificado de teste (uma vez só) com o **openssl**, que vem no Git Bash. Troque o IP pelo do seu computador:
   ```bash
   mkdir -p ~/.quantixlab && cd ~/.quantixlab
   MSYS_NO_PATHCONV=1 openssl req -x509 -newkey rsa:2048 -nodes -sha256 -days 825 \
     -keyout chave.pem -out certificado.pem -subj "/CN=QuantixLab local" \
     -addext "subjectAltName=DNS:localhost,IP:127.0.0.1,IP:192.168.1.206" \
     -addext "extendedKeyUsage=serverAuth"
   ```
   O certificado fica em `C:\Users\<você>\.quantixlab\`, **fora do projeto**, para a chave nunca ser publicada por engano.
2. Ligue o servidor de novo. Ele passa a mostrar também `https://192.168.1.206:8443/foto.html`.
3. No celular, abra esse endereço. O Chrome avisa "Sua conexão não é particular", porque o certificado foi feito pelo seu computador. Toque em **Avançado → Continuar**.
4. Toque em **Tirar foto** → **Permitir**.

> Se o IP do computador mudar (outro Wi-Fi), refaça o certificado com o IP novo.

No site publicado (Netlify), o https já vem pronto e não aparece aviso nenhum.

---

## 3. Lista de conferência antes de publicar

- [ ] Abrir algumas calculadoras de cada módulo e conferir as respostas com contas feitas à mão
- [ ] Campos vazios, letras e zero mostram dica em vermelho, nunca tela quebrada
- [ ] Trocar **Só a conta** ↔ **Explicação detalhada**
- [ ] Gráfico: zoom com dedos, botões, ↺ e tela cheia
- [ ] Celular: menu ☰ Conteúdos abre e fecha; nada vaza para o lado
- [ ] Foto: câmera ao vivo (https), recorte, leitura, troca de caractere por toque
- [ ] Testar no Chrome (Android) e, se possível, no Safari (iPhone)
- [ ] Console do navegador (F12) sem erros vermelhos

---

## 4. Publicar o site (Netlify, gratuito)

O site é só HTML, CSS e JS. Qualquer hospedagem de site estático serve (Netlify, GitHub Pages, Vercel, Cloudflare Pages).

### 4.1 Netlify ligado ao GitHub (recomendado)

O código fica em `github.com/FilipeAraujo-exe/Educational_Calculator_Project`. Ligado ao GitHub, o Netlify **publica sozinho** a cada `git push`.

1. Em **app.netlify.com**: **Add new project → Import an existing project → GitHub**.
2. Autorize o Netlify no GitHub e escolha o repositório `Educational_Calculator_Project`.
3. Configuração:
   - **Branch to deploy:** `main`
   - **Build command:** deixe **vazio** (não há compilação)
   - **Publish directory:** `.` (a raiz do repositório)
4. Clique em **Deploy**. Em menos de um minuto sai o link.
5. Em **Project configuration → Change project name**, escolha o nome (`quantixlab` → `https://quantixlab.netlify.app`).

Para atualizar o site depois:
```bash
git add .
git commit -m "O que mudou"
git push
```

### 4.2 Netlify arrastando a pasta (sem GitHub)

1. Faça uma cópia da pasta do projeto **sem** os arquivos de teste local (`servidor-local.js` e `Abrir site local.bat`). Se publicar pelo GitHub (4.1), isso já é automático.
2. Entre em **app.netlify.com/drop** (crie a conta gratuita).
3. Arraste a pasta para a página. Em segundos sai um link `https://<nome>.netlify.app`.
4. Em **Site configuration → Change site name**, escolha um nome, por exemplo `quantixlab.netlify.app`.
5. Para atualizar depois: **Deploys** → arraste a pasta nova.

O https vem automático, então a câmera ao vivo funciona no celular sem aviso.

**Domínio próprio** (opcional, pago): um `.com.br` sai em torno de R$ 40 por ano no registro.br e pode ser ligado ao Netlify em **Domain management**.

---

## 5. Aplicativo para a Play Store (offline)

O plano para um aplicativo que **instala e funciona offline desde a primeira vez**:

1. **Trazer as bibliotecas de leitura para dentro do projeto.** Baixe Tesseract.js (script, worker, motor WebAssembly e os dados `por` e `eng`) e PDF.js (script e worker), cerca de 13 MB, para uma pasta como `js/bibliotecas/`. Depois troque os endereços em `LeitorDeArquivo` (`TESSERACT`, `PDFJS`, `PDFJS_WORKER`) e as opções do worker do Tesseract (`workerPath`, `corePath`, `langPath`) para os arquivos locais.
2. **Capacitor:** coloca a pasta do site dentro de um aplicativo Android de verdade.
   ```bash
   npm init -y
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap init QuantixLab br.quantixlab.app --web-dir "pasta-do-site"
   npx cap add android
   npx cap sync
   npx cap open android
   ```
3. **Permissão da câmera:** no `AndroidManifest.xml`, acrescente `<uses-permission android:name="android.permission.CAMERA" />`. O aplicativo pede a permissão na primeira foto.
4. **Gerar o pacote:** no **Android Studio** (gratuito), use *Build → Generate Signed Bundle* para gerar o `.aab`. Guarde bem a **chave de assinatura**: sem ela não dá para atualizar o aplicativo.
5. **Play Console:**
   - conta de desenvolvedor: US$ 25, pagos uma vez;
   - política de privacidade: as fotos são lidas no aparelho e nada é enviado;
   - questionário de público-alvo: há crianças, então siga a política de Famílias;
   - contas pessoais novas precisam testar com 12 pessoas por 14 dias antes de publicar.

O que já existe no computador de desenvolvimento: Node 24, npm e Java 17. Falta o **Android Studio**.

---

## 6. Atualizar a versão publicada

1. Faça as mudanças e teste localmente (seções 2 e 3).
2. Gere a pasta sem os arquivos de teste local.
3. Netlify → Deploys → arraste a pasta nova.
4. Se o navegador de alguém mostrar a versão antiga, peça para recarregar (no celular: puxar a página para baixo; no computador: Ctrl + Shift + R).

---

## Aparecer no Google

Cada calculadora tem uma página própria, como `quantixlab.com.br/calculadora/funcao-1-grau`, com:

- **título e descrição próprios**, que são o texto azul e o resumo do resultado no Google;
- **ícone** (`favicon.svg`, `favicon-48.png`, `apple-touch-icon.png`), que é a bolinha ao lado do nome do site;
- **dados estruturados** (JSON-LD), que dizem ao Google o nome do site ("QuantixLab"), que é uma calculadora educacional gratuita e o caminho QuantixLab › nível › calculadora;
- **conteúdo já escrito no HTML**: o nome da calculadora como título principal (h1), o menu com links para todas as calculadoras, o formulário, as fórmulas e um **exemplo resolvido** passo a passo (com os valores padrão). Assim o Google e as IAs (Gemini, Resumos de IA) leem a página inteira mesmo sem rodar o JavaScript. Quando a página abre, o JavaScript refaz tudo normalmente.
- **seção fixa "Como usar"** no fim de cada página: explicação, exemplo resolvido e **perguntas frequentes**. As perguntas ficam em `ferramentas/perguntas-frequentes.js` (por enquanto, nas 12 calculadoras mais procuradas) e também vão para o Google como dados estruturados (FAQPage). Para pôr perguntas em outra calculadora, escreva-as nesse arquivo e rode o gerador.
- **cada link do menu abre o endereço da calculadora** (`/calculadora/<id>`), e não só troca o conteúdo na mesma página.

As páginas e o `sitemap.xml` são gerados por `node ferramentas/gerar-paginas.js`. Depois de criar ou mudar uma calculadora, rode-o, faça commit e push.

No **Google Search Console**, depois de publicar, reenvie o sitemap em **Sitemaps** (`sitemap.xml`). O Google leva de dias a semanas para mostrar páginas novas, e o ícone e o nome do site costumam aparecer depois disso.

---

## Domínio próprio: quantixlab.com.br

- **Registro:** Registro.br, no CPF do autor. Vence todo ano em **24/12**. Deixe a renovação automática ligada: domínio vencido pode ser registrado por outra pessoa.
- **DNS** (Registro.br → DNS → Configurar zona DNS, modo avançado):

  | Tipo | Nome | Dados |
  |---|---|---|
  | A | quantixlab.com.br | `99.83.231.61` |
  | CNAME | www.quantixlab.com.br | `quantixlab.netlify.app` |

  O Netlify sugere `75.2.60.5`, mas esse endereço não abria em algumas operadoras brasileiras. O `99.83.231.61` é o outro endereço oficial do mesmo balanceador do Netlify (`apex-loadbalancer.netlify.com`).
- **Netlify:** `quantixlab.com.br` é o domínio principal e o https é automático. `www.quantixlab.com.br` leva para ele pelo próprio Netlify; `quantixlab.netlify.app` leva para ele pelo arquivo `_redirects` (redirecionamento 301, para o Google trocar o endereço). Não apague o `_redirects`.
- **No código**, o endereço do site aparece em `ferramentas/gerar-paginas.js` (constante `SITE`), `index.html`, `foto.html` e `robots.txt`. Se ele mudar, troque nesses arquivos e rode `node ferramentas/gerar-paginas.js`.


---

## Hospedagem: GitHub Pages

Desde 25/12/2026 o site fica no **GitHub Pages**, que é grátis e não tem limite de publicações. O plano grátis do Netlify cobra créditos por publicação e, se eles acabarem, o site pode ser pausado.

- **Publicar:** é só fazer push na branch `main`. Em um ou dois minutos o site é atualizado.
- **Configuração** (GitHub → repositório → Settings → Pages): fonte "Deploy from a branch", branch `main`, pasta `/ (root)`, domínio `quantixlab.com.br`, "Enforce HTTPS" ligado.
- **Arquivos do GitHub Pages:** `CNAME` (o domínio), `.nojekyll` (publica os arquivos como estão) e `404.html` (página de endereço inexistente). Não apague nenhum deles.
- **DNS no Registro.br:**

  | Tipo | Nome | Dados |
  |---|---|---|
  | A | quantixlab.com.br | `185.199.108.153` |
  | A | quantixlab.com.br | `185.199.109.153` |
  | A | quantixlab.com.br | `185.199.110.153` |
  | A | quantixlab.com.br | `185.199.111.153` |
  | CNAME | www.quantixlab.com.br | `filipearaujo-exe.github.io` |

- **Netlify:** o projeto `quantixlab` continua existindo só para o `quantixlab.netlify.app` redirecionar para o `quantixlab.com.br` (arquivo `_redirects`), o que a Mudança de endereço do Google exige. Não apague o projeto do Netlify.
