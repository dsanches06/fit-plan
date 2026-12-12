# FitPlan AI

Aplicação web para criar avaliações e planos personalizados de treino e alimentação. O utilizador responde a três etapas de questionário, escolhe uma avaliação corporal, alimentar ou ambas, e consulta o resultado com opção de descarregar um PDF.

O frontend usa React, TypeScript, Vite e Tailwind CSS. A API Express coordena um pipeline de três etapas com Groq e Gemini para analisar as respostas, criar os planos e rever o resultado.

**[Ver código-fonte](https://github.com/dsanches06/fit-plan)**

## Capturas de ecrã

### Desktop

![Página inicial do FitPlan AI em desktop](./frontend/public/screenshot/home-desktop.png)

### Mobile

<img src="./frontend/public/screenshot/questionario-01-dados-corporais-mobile.png" alt="Questionário do FitPlan AI em mobile" width="300">

## Funcionalidades

- Páginas inicial e “Sobre”.
- Questionário em três etapas: dados corporais, atividade física e saúde, objetivos e preferências.
- Avaliação corporal, alimentar ou combinada.
- Resumo personalizado, plano semanal de treino e/ou alimentação e recomendações.
- Download do plano em PDF.
- Pipeline de IA: análise com Groq, criação do plano com Gemini e revisão final com Groq.

## Tecnologias

- **Frontend:** React, TypeScript, React Router, Vite, Tailwind CSS e Lucide React.
- **PDF:** jsPDF.
- **Backend:** Node.js, Express e Zod.
- **IA:** Groq e Gemini.

## Executar localmente

É necessário ter Node.js 20 ou superior e npm instalados.

Instala as dependências na raiz do projeto:

```bash
npm run install-all
```

Cria `backend/.env` a partir de `backend/.env.example` e configura `GROQ_API_KEY` e `GEMINI_API_KEY`.

Inicia o backend:

```bash
cd backend
npm start
```

Noutro terminal, inicia o frontend:

```bash
cd frontend
npm run dev
```

O Vite disponibiliza a aplicação em `http://localhost:5173` e encaminha os pedidos `/api` para `http://localhost:3000`.

### Comandos disponíveis

| Diretório | Comando | Descrição |
| --- | --- | --- |
| Raiz | `npm run install-all` | Instala as dependências do backend e do frontend |
| Raiz | `npm run build` | Instala as dependências e cria o build do frontend |
| `frontend/` | `npm run dev` | Inicia o servidor de desenvolvimento |
| `frontend/` | `npm run build` | Verifica os tipos e cria o build de produção |
| `frontend/` | `npm run lint` | Analisa o código com Oxlint |
| `frontend/` | `npm run preview` | Pré-visualiza o build |
| `backend/` | `npm start` | Inicia a API em desenvolvimento |
| `backend/` | `npm run start:prod` | Inicia a API em produção |
