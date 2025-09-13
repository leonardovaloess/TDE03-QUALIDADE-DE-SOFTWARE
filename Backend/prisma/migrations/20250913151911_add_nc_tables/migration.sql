-- AlterTable
ALTER TABLE "auditorias" ADD COLUMN "percentualAderencia" REAL;
ALTER TABLE "auditorias" ADD COLUMN "respostasConformes" INTEGER;
ALTER TABLE "auditorias" ADD COLUMN "respostasNA" INTEGER;
ALTER TABLE "auditorias" ADD COLUMN "respostasNaoConformes" INTEGER;
ALTER TABLE "auditorias" ADD COLUMN "totalPerguntas" INTEGER;

-- CreateTable
CREATE TABLE "nao_conformidades" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "auditoriaId" INTEGER NOT NULL,
    "perguntaId" INTEGER,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "prioridade" TEXT NOT NULL DEFAULT 'MEDIA',
    "status" TEXT NOT NULL DEFAULT 'ABERTA',
    "responsavel" TEXT,
    "prazoResolucao" DATETIME,
    "dataResolucao" DATETIME,
    "acaoCorretiva" TEXT,
    "planoAcao" TEXT,
    "escalonada" BOOLEAN NOT NULL DEFAULT false,
    "dataEscalacao" DATETIME,
    "nivelEscalacao" INTEGER NOT NULL DEFAULT 0,
    "responsavelEscalacao" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "nao_conformidades_auditoriaId_fkey" FOREIGN KEY ("auditoriaId") REFERENCES "auditorias" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "nao_conformidades_perguntaId_fkey" FOREIGN KEY ("perguntaId") REFERENCES "perguntas" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "comunicacoes_nc" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "naoConformidadeId" INTEGER NOT NULL,
    "destinatario" TEXT NOT NULL,
    "email" TEXT,
    "telefone" TEXT,
    "assunto" TEXT NOT NULL,
    "mensagem" TEXT NOT NULL,
    "tipoEnvio" TEXT NOT NULL DEFAULT 'EMAIL',
    "enviado" BOOLEAN NOT NULL DEFAULT false,
    "dataEnvio" DATETIME,
    "tentativas" INTEGER NOT NULL DEFAULT 0,
    "ultimaTentativa" DATETIME,
    "erroEnvio" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "comunicacoes_nc_naoConformidadeId_fkey" FOREIGN KEY ("naoConformidadeId") REFERENCES "nao_conformidades" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "historico_nc" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "naoConformidadeId" INTEGER NOT NULL,
    "acao" TEXT NOT NULL,
    "statusAnterior" TEXT,
    "statusNovo" TEXT,
    "detalhes" TEXT,
    "usuario" TEXT NOT NULL,
    "dataAcao" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "historico_nc_naoConformidadeId_fkey" FOREIGN KEY ("naoConformidadeId") REFERENCES "nao_conformidades" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "escalonamentos_nc" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "naoConformidadeId" INTEGER NOT NULL,
    "nivel" INTEGER NOT NULL,
    "responsavelAnterior" TEXT,
    "responsavelNovo" TEXT NOT NULL,
    "motivo" TEXT NOT NULL,
    "prazoAnterior" DATETIME,
    "prazoNovo" DATETIME,
    "dataEscalacao" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "escalonamentos_nc_naoConformidadeId_fkey" FOREIGN KEY ("naoConformidadeId") REFERENCES "nao_conformidades" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "configuracao_escalonamento" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nivel" INTEGER NOT NULL,
    "tempoLimite" INTEGER NOT NULL,
    "responsaveis" TEXT NOT NULL,
    "emailTemplate" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "configuracao_escalonamento_nivel_key" ON "configuracao_escalonamento"("nivel");
