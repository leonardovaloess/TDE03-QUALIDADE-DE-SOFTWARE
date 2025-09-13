/*
  Warnings:

  - You are about to drop the column `resposta` on the `respostas` table. All the data in the column will be lost.
  - Added the required column `tipoRespostaId` to the `respostas` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "tipos_resposta" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "codigo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_respostas" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "auditoriaId" TEXT NOT NULL,
    "perguntaId" TEXT NOT NULL,
    "tipoRespostaId" TEXT NOT NULL,
    "observacao" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "respostas_auditoriaId_fkey" FOREIGN KEY ("auditoriaId") REFERENCES "auditorias" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "respostas_perguntaId_fkey" FOREIGN KEY ("perguntaId") REFERENCES "perguntas" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "respostas_tipoRespostaId_fkey" FOREIGN KEY ("tipoRespostaId") REFERENCES "tipos_resposta" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_respostas" ("auditoriaId", "createdAt", "id", "observacao", "perguntaId", "updatedAt") SELECT "auditoriaId", "createdAt", "id", "observacao", "perguntaId", "updatedAt" FROM "respostas";
DROP TABLE "respostas";
ALTER TABLE "new_respostas" RENAME TO "respostas";
CREATE UNIQUE INDEX "respostas_auditoriaId_perguntaId_key" ON "respostas"("auditoriaId", "perguntaId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "tipos_resposta_codigo_key" ON "tipos_resposta"("codigo");
