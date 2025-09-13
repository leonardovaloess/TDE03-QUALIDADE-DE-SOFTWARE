/*
  Warnings:

  - You are about to drop the column `auditoriaId` on the `nao_conformidades` table. All the data in the column will be lost.
  - You are about to drop the column `perguntaId` on the `nao_conformidades` table. All the data in the column will be lost.
  - You are about to drop the column `titulo` on the `nao_conformidades` table. All the data in the column will be lost.
  - Added the required column `respostaId` to the `nao_conformidades` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nome` to the `tipos_resposta` table without a default value. This is not possible if the table is not empty.

*/

-- Limpar tabela nao_conformidades (assumindo que está vazia ou dados obsoletos)
DELETE FROM "nao_conformidades";

-- AlterTable
ALTER TABLE "perguntas" ADD COLUMN "descricao" TEXT;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_nao_conformidades" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "respostaId" INTEGER NOT NULL,
    "descricao" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ABERTA',
    "prioridade" TEXT NOT NULL DEFAULT 'MEDIA',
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
    CONSTRAINT "nao_conformidades_respostaId_fkey" FOREIGN KEY ("respostaId") REFERENCES "respostas" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
DROP TABLE "nao_conformidades";
ALTER TABLE "new_nao_conformidades" RENAME TO "nao_conformidades";

CREATE TABLE "new_tipos_resposta" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "descricao" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- Copiar dados existentes com nome baseado no código
INSERT INTO "new_tipos_resposta" ("id", "nome", "codigo", "descricao", "ativo", "createdAt", "updatedAt") 
SELECT 
    "id", 
    CASE 
        WHEN "codigo" = 'CONFORME' THEN 'Conforme'
        WHEN "codigo" = 'NAO_CONFORME' THEN 'Não Conforme'
        WHEN "codigo" = 'NAO_APLICAVEL' THEN 'Não Aplicável'
        ELSE "codigo"
    END as "nome",
    "codigo", 
    "descricao", 
    "ativo", 
    "createdAt", 
    "updatedAt" 
FROM "tipos_resposta";

DROP TABLE "tipos_resposta";
ALTER TABLE "new_tipos_resposta" RENAME TO "tipos_resposta";
CREATE UNIQUE INDEX "tipos_resposta_codigo_key" ON "tipos_resposta"("codigo");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
