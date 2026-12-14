# Lêbook

O Lêbook é um aplicativo móvel pessoal e totalmente offline para organizar e ler sua biblioteca de livros em PDF no Android. Ele permite importar arquivos do aparelho, personalizar capas e metadados, organizar a estante por categorias e acompanhar o progresso da leitura automaticamente.

## Funcionalidades

- Importar livros em PDF do dispositivo e mantê-los armazenados localmente no aplicativo.
- Cadastrar e editar título, autor, gênero/categoria, descrição e número total de páginas.
- Escolher uma capa personalizada da galeria ou usar capas tipográficas geradas localmente.
- Buscar livros por título ou autor e filtrar por status (`Todos`, `Lendo`, `Não iniciados`, `Concluídos`).
- Organizar a biblioteca por gênero na aba **Organizar**, com contagem de livros por status.
- Ler os PDFs diretamente dentro do aplicativo, com controle de zoom, modo claro/escuro e salto para página específica.
- Salvar automaticamente a última página lida e o total de páginas detectado no PDF, mantendo também a opção de ajuste manual nos detalhes do livro.

## Como os dados são armazenados

O Lêbook funciona 100% offline. Os metadados e o progresso dos livros ficam em um banco **SQLite** local (`lebook.db`), e os PDFs e capas personalizadas são copiados para o armazenamento interno do aplicativo via **Expo FileSystem**. O projeto não utiliza login, contas, servidor backend, sincronização em nuvem ou APIs externas.

Como os dados são locais, a biblioteca não é transferida automaticamente para outro dispositivo. Mantenha cópias de segurança dos seus PDFs originais, pois a desinstalação do aplicativo remove o banco e os arquivos salvos por ele.

## Tecnologias

- Expo SDK 58
- React Native 0.88
- React 19
- JavaScript puro (sem TypeScript)
- Expo SQLite
- Expo FileSystem, DocumentPicker e ImagePicker
- React Native WebView + PDF.js (`pdfjs-dist`) empacotado localmente para leitura offline
- NativeWind e Tailwind CSS
- EAS Build (perfis de desenvolvimento, preview e produção em `eas.json`)

As versões exatas das dependências estão em `package.json` e `package-lock.json`.

## Requisitos

- Node.js e npm instalados.
- Um dispositivo Android físico (com Expo Go ou build nativo) ou emulador compatível.

## Executar localmente

Na pasta do projeto, instale as dependências e inicie o Expo:

```bash
npm install
npm run start
```

Para iniciar diretamente em uma plataforma:

```bash
npm run android
npm run ios
npm run web
```

> A disponibilidade de recursos como seleção de arquivos e leitor offline é voltada principalmente para Android; a execução em iOS requer ambiente macOS/Xcode compatível.

## Estrutura do projeto

```text
.
├── App.js
├── app.json
├── eas.json
├── assets/                 # Ícones adaptativos, splash screen e logotipos do Lêbook
└── src/
    ├── components/         # Cabeçalho, navbar, capas, cartões, formulários e leitor PDF
    ├── constants/          # Paletas de capa e opções de gênero
    ├── database/           # Inicialização do SQLite e repositório dos livros
    ├── hooks/              # Estado e ações da biblioteca (`useBooks`)
    ├── screens/            # Telas da estante (`LibraryScreen`) e organização (`OrganizeScreen`)
    ├── services/           # Armazenamento local, seletores de arquivos e serviço do leitor PDF
    ├── utils/              # Busca, status, progresso e template HTML do leitor PDF
    └── vendor/             # Bundle local do PDF.js para renderização 100% offline
```

## Scripts disponíveis

- `npm run start` — inicia o servidor de desenvolvimento Expo.
- `npm run android` — inicia o projeto no Android.
- `npm run ios` — inicia o projeto no iOS.
- `npm run web` — inicia a versão web.
- `npm run lint` — executa o ESLint configurado pelo Expo.

## Leitura de PDFs

Os livros são abertos em um leitor embutido no próprio aplicativo (`PdfReaderModal`), baseado em `WebView` e `PDF.js` empacotado localmente, sem depender de conexão ou aplicativos externos. Ao abrir um livro, o leitor retoma automaticamente a última página salva, preenche o total real de páginas quando necessário e grava no SQLite cada mudança de página durante a leitura e ao fechar.
