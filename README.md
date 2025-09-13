# Sistema de Auditoria de Qualidade

Sistema web para automatização de auditorias de qualidade com checklists, cálculo de aderência e gestão de não-conformidades.

## Tecnologias

### Backend

- Node.js + Express
- Prisma ORM
- SQLite
- CORS habilitado

### Frontend

- React + Vite
- TailwindCSS
- ShadcnUI
- Axios

## Estrutura do Projeto

```
├── Backend/
│   ├── Controller/
│   ├── Service/
│   ├── Middlewares/
│   ├── prisma/
│   ├── app.js
│   └── routes.js
├── Frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── service/
│   │   ├── components/
│   │   └── views/
│   ├── vite.config.js
│   └── package.json
└── package.json
```

## Scripts Disponíveis

### Instalação

```bash
# Instalar dependências de ambos os projetos
npm run install:all

# Instalar apenas backend
npm run install:backend

# Instalar apenas frontend
npm run install:frontend
```

### Desenvolvimento

```bash
# Executar frontend e backend simultaneamente
npm run dev

# Executar apenas backend
npm run backend:dev

# Executar apenas frontend
npm run frontend:dev
```

### Produção

```bash
# Build do frontend
npm run build

# Executar em modo produção
npm start
```

## Configuração

### Backend

- Porta padrão: 3001
- Database: SQLite (arquivo local)
- CORS: Habilitado para todos os domínios

### Frontend

- Porta padrão: 3000
- API Base URL: http://localhost:3001/api

## Como usar

1. Clonar o repositório
2. Instalar dependências: `npm run install:all`
3. Executar em modo desenvolvimento: `npm run dev`
4. Acessar:
   - Frontend: http://localhost:3000
   - Backend: http://localhost:3001
   - API: http://localhost:3001/api

## Prisma (Backend)

```bash
# Gerar cliente Prisma
cd Backend && npm run prisma:generate

# Executar migrações
cd Backend && npm run prisma:migrate

# Abrir Prisma Studio
cd Backend && npm run prisma:studio

# Executar seed
cd Backend && npm run prisma:seed
```
