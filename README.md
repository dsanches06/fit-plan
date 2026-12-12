# FitPlan AI

Aplicação web para criar avaliações e planos personalizados de treino e alimentação com apoio de inteligência artificial. O utilizador poderá preencher questionários, escolher o tipo de avaliação, consultar o resultado e descarregar o plano em PDF.

> **Estado atual:** o frontend React + Vite está ligado a uma API Express em `backend/`. O backend valida os dados, calcula métricas base e coordena três etapas com Groq + Gemini.

## Estrutura

```text
fit-plan/
├── backend/
│   ├── package.json
│   ├── package-lock.json
│   ├── .env.example
│   └── src/
│       ├── app.js
│       ├── config/
│       ├── controllers/
│       ├── genai/
│       ├── middlewares/
│       ├── routes/
│       ├── schemas/
│       ├── services/
│       └── utils/
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
├── .gitignore
└── README.md
```

## Funcionalidades previstas

- Página inicial e página “Sobre”.
- Questionário em três etapas:
  1. **Informações corporais:** idade, sexo, altura e peso.
  2. **Atividade física e saúde:** prática desportiva, frequência de treino, condições relevantes e suplementos.
  3. **Objetivos e preferências:** objetivo físico e preferências alimentares.
- Seleção de avaliação corporal, alimentar ou ambas.
- Resultado personalizado com resumo, plano de treino, plano alimentar e recomendações.
- Visualização do resultado e download em PDF.
- PDF semanal com uma página corporal, uma página alimentar ou duas páginas para ambas.
- Armazenamento inicial das respostas no `localStorage`, sem conta de utilizador ou base de dados.

## Fluxo da API

O utilizador preencherá os três questionários e escolherá o tipo de avaliação. A API Express recebe o JSON e coordena três etapas:

1. **Groq `openai/gpt-oss-20b`:** analisa perfil, riscos e restrições.
2. **Gemini `gemini-3.5-flash-lite`:** cria o plano detalhado de treino e/ou alimentação.
3. **Groq `openai/gpt-oss-120b`:** revê o plano e devolve o JSON final.

Antes da chamada à IA, o backend valida os dados com Zod e calcula IMC, BMR, calorias de manutenção e alvo.

## Tecnologias

- **Frontend:** React, TypeScript, Vite e Tailwind CSS.
- **Download PDF:** jsPDF.
- **Ícones:** Font Awesome.
- **Backend:** Node.js, Express, CORS, dotenv e Zod.
- **IA:** SDK oficial da Groq (`groq-sdk`) e SDK oficial do Gemini (`@google/genai`).

## Requisitos

- Node.js 20 ou superior
- npm

## Instalação

Instala as dependências de cada projeto:

```bash
cd backend
npm install
cp .env.example .env

cd ../frontend
npm install
```

## Desenvolvimento

Inicia primeiro o backend:

```bash
cd backend
npm start
```

Depois inicia o frontend:

```bash
cd frontend
npm run dev
```

O frontend usa `/api` e o proxy do Vite encaminha os pedidos para `http://localhost:3000`.

Preenche `GROQ_API_KEY` e `GEMINI_API_KEY` no ficheiro `backend/.env`.

## Scripts do frontend

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

## Scripts do backend

```bash
npm start
npm run start:prod
```
