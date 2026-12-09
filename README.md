# FitPlan AI

Aplicação web para criar avaliações e planos personalizados de treino e alimentação com apoio de inteligência artificial. O utilizador poderá preencher questionários, escolher o tipo de avaliação e consultar ou imprimir o resultado.

> **Estado atual:** o frontend React + Vite está em `frontend/`, com Tailwind CSS integrado. O backend em `backend/` é um projeto Node.js com Express, CORS, dotenv e o SDK da Groq instalados. Ainda não há servidor, rotas ou integração com IA implementados.

## Estrutura

```text
fit-plan/
├── backend/
│   ├── package.json
│   └── package-lock.json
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
- Visualização e impressão do resultado.
- Armazenamento inicial das respostas no `localStorage`, sem conta de utilizador ou base de dados.

## Modelo de negócio planeado

O utilizador preencherá os três questionários e escolherá o tipo de avaliação. A futura API Express receberá esses dados e coordenará três etapas com IA Groq:

1. **Organização dos dados:** interpretar e estruturar as respostas.
2. **Preparação do plano:** propor treino e alimentação de acordo com os objetivos.
3. **Avaliação final:** rever e apresentar o resultado personalizado.

O resultado será mostrado no frontend e poderá ser impresso. Este fluxo é o modelo planeado; a API e os agentes ainda não foram criados.

## Tecnologias

- **Frontend:** React, TypeScript, Vite e Tailwind CSS.
- **Ícones:** Font Awesome.
- **Backend:** Node.js, Express, CORS e dotenv.
- **IA planeada:** SDK oficial da Groq (`groq-sdk`).
- **Persistência inicial planeada:** `localStorage` do navegador.

## Requisitos

- Node.js 20 ou superior
- npm

## Instalação

Instala as dependências de cada projeto:

```bash
cd backend
npm install

cd ../frontend
npm install
```

## Desenvolvimento

O frontend pode ser iniciado no diretório `frontend`:

```bash
cd frontend
npm run dev
```

Abre o endereço indicado pelo Vite (normalmente `http://localhost:5173`). O backend ainda não tem comandos de execução porque a API será criada numa etapa posterior.

## Scripts do frontend

```bash
npm run dev
npm run build
npm run preview
npm run lint
```
