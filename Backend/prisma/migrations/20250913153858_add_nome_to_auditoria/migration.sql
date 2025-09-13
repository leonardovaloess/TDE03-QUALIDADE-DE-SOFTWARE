/*
  Warnings:

  - Added the required column `nome` to the `auditorias` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_auditorias" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "checklistId" INTEGER NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "dataInicio" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dataFim" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'EM_ANDAMENTO',
    "observacoes" TEXT,
    "totalPerguntas" INTEGER,
    "respostasConformes" INTEGER,
    "respostasNaoConformes" INTEGER,
    "respostasNA" INTEGER,
    "percentualAderencia" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "auditorias_checklistId_fkey" FOREIGN KEY ("checklistId") REFERENCES "checklists" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "auditorias_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_auditorias" ("checklistId", "createdAt", "dataFim", "dataInicio", "id", "observacoes", "percentualAderencia", "respostasConformes", "respostasNA", "respostasNaoConformes", "status", "totalPerguntas", "updatedAt", "usuarioId") SELECT "checklistId", "createdAt", "dataFim", "dataInicio", "id", "observacoes", "percentualAderencia", "respostasConformes", "respostasNA", "respostasNaoConformes", "status", "totalPerguntas", "updatedAt", "usuarioId" FROM "auditorias";
DROP TABLE "auditorias";
ALTER TABLE "new_auditorias" RENAME TO "auditorias";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
