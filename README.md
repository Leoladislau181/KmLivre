# KM Livre

Aplicativo web **mobile-first / exclusivo para celular (PWA)** para motoristas de aplicativo controlarem exclusivamente os quilômetros percorridos em compromissos particulares durante o trabalho, utilizando apenas a leitura do hodômetro.

Todos os dados são armazenados localmente no navegador (`localStorage`), sem necessidade de login, servidor ou conexão com a internet após o primeiro carregamento.

## Funcionalidades

- **Registro de saída particular**: informe o hodômetro inicial e uma descrição opcional (com sugestões rápidas como *Mercado*, *Banco*, *Consulta*, etc.).
- **Controle de saída ativa**: impede iniciar uma nova saída enquanto houver uma em andamento e preserva o estado mesmo após fechar ou atualizar o navegador.
- **Finalização e cálculo automático**: calcula `KM FINAL - KM INICIAL` com suporte a decimais (`0,1 km`), impede valores inválidos ou negativos e solicita confirmação antes de salvar com `0 km`.
- **Resumo na tela inicial**: exibe o total de quilômetros particulares concluídos, a quantidade de saídas e a distância da última saída.
- **Histórico completo com filtro de tempo**:
  - Filtros por **Todos**, **Hoje**, **Semana** (segunda-feira a domingo), **Mês** e **Personalizado** (intervalo de datas).
  - Subtotal de saídas e quilômetros do período filtrado.
  - Edição de registros concluídos com recálculo automático e exclusão com confirmação.
- **Backup e segurança dos dados**: exportação e importação em arquivo `.json` com validação de integridade e confirmação antes de sobrescrever registros existentes, além da opção de apagar todos os dados.
- **PWA Offline**: instalável na tela inicial do Android e iPhone (Safari) com suporte offline via Service Worker.

## Tecnologias

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/) + [`vite-plugin-pwa`](https://vite-pwa-org.netlify.app/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/)

## Como executar localmente

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Verificar tipos TypeScript
npm run lint

# Gerar build de produção
npm run build
```

## Publicação na Vercel

O projeto já inclui o arquivo `vercel.json` configurado para Vite, roteamento SPA e cabeçalhos de cache do PWA (`sw.js` e `manifest.webmanifest`).

1. Acesse a [Vercel](https://vercel.com/) e clique em **Add New Project**.
2. Importe o repositório do GitHub.
3. A Vercel detectará automaticamente o framework **Vite** (`npm run build` e diretório de saída `dist`), sem necessidade de variáveis de ambiente.
4. Clique em **Deploy**.

## Estrutura do projeto

```text
├── public/                 # Ícones PWA (SVG, PNG e Apple Touch Icon)
├── src/
│   ├── components/         # Telas e painéis inferiores (modais mobile)
│   ├── hooks/              # Hooks de instalação PWA e status offline
│   ├── services/           # Persistência em localStorage e backup JSON
│   ├── types/              # Tipagens TypeScript
│   ├── utils/              # Cálculos de hodômetro e filtros de data
│   ├── App.tsx             # Estrutura principal e navegação inferior
│   ├── index.css           # Configuração Tailwind CSS e fontes
│   └── main.tsx            # Ponto de entrada e registro do Service Worker
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```
