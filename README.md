# Lêbook

O Lêbook é um aplicativo móvel para organizar uma biblioteca pessoal de livros em PDF. Ele permite importar arquivos do aparelho, registrar informações sobre cada livro, organizar a estante e acompanhar manualmente o progresso da leitura.

## Funcionalidades

- Importar livros em PDF do dispositivo.
- Cadastrar título, autor, gênero, descrição e número total de páginas.
- Escolher uma capa personalizada ou usar capas geradas pelo aplicativo.
- Buscar livros por título ou autor e filtrar por status de leitura.
- Organizar a biblioteca por gênero e visualizar livros não iniciados, em andamento ou concluídos.
- Registrar a página atual e acompanhar o percentual de leitura quando o total de páginas é informado.
- Abrir o PDF usando o visualizador disponível no dispositivo.

## Como os dados são armazenados

O Lêbook funciona localmente. Os metadados dos livros ficam em um banco SQLite no dispositivo, e os PDFs e as capas são copiados para o armazenamento do aplicativo. O código atual não implementa login, contas, envio para um servidor, sincronização entre dispositivos ou tokens de autenticação.

Como os dados são locais, a biblioteca não é transferida automaticamente para outro dispositivo. Faça cópias dos PDFs originais por conta própria; o projeto ainda não oferece uma função para exportar ou restaurar a biblioteca. A remoção do aplicativo pode apagar os arquivos e o banco armazenados por ele.

## Tecnologias

- Expo SDK 58
- React Native 0.88
- React 19
- Expo SQLite
- Expo FileSystem, DocumentPicker e ImagePicker
- NativeWind e Tailwind CSS
- EAS Build, com perfis de desenvolvimento, preview e produção configurados

As versões exatas das dependências estão em `package.json` e `package-lock.json`.

## Requisitos

- Node.js e npm instalados.
- Um dispositivo ou emulador compatível com Expo para executar a versão móvel.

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

A execução em iOS requer o ambiente de desenvolvimento compatível com iOS. A disponibilidade de recursos como seleção e visualização de arquivos pode variar entre plataformas.

## Estrutura do projeto

```text
.
├── App.js
├── assets/                 # Ícones, logotipos e imagens do aplicativo
└── src/
    ├── components/         # Componentes reutilizáveis e modais
    ├── constants/          # Temas de capa e opções de gênero
    ├── database/           # Inicialização do SQLite e operações dos livros
    ├── hooks/              # Estado e ações da biblioteca
    ├── screens/            # Telas da estante e de organização
    ├── services/           # Seleção, cópia, abertura e remoção de arquivos
    └── utils/              # Busca, status e cálculo de progresso
```

## Scripts disponíveis

- `npm run start` — inicia o servidor de desenvolvimento Expo.
- `npm run android` — inicia o projeto no Android.
- `npm run ios` — inicia o projeto no iOS.
- `npm run web` — inicia a versão web.
- `npm run lint` — executa o ESLint configurado pelo Expo.

## Leitura de PDFs

O aplicativo abre o arquivo com o recurso de visualização do sistema, em vez de renderizar as páginas dentro de uma tela própria do Lêbook. O progresso é atualizado pelo usuário na tela de detalhes do livro; ele não é sincronizado automaticamente com a posição do leitor de PDF.
