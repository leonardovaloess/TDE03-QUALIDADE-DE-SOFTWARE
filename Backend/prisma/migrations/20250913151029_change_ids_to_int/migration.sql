/*
  Warnings:

  - The primary key for the `auditorias` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `checklistId` on the `auditorias` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `id` on the `auditorias` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `usuarioId` on the `auditorias` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - The primary key for the `checklists` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `checklists` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - The primary key for the `perguntas` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `checklistId` on the `perguntas` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `id` on the `perguntas` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - The primary key for the `respostas` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `auditoriaId` on the `respostas` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `id` on the `respostas` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `perguntaId` on the `respostas` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - You are about to alter the column `tipoRespostaId` on the `respostas` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - The primary key for the `tipos_resposta` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `tipos_resposta` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - The primary key for the `usuarios` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `usuarios` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_auditorias" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "checklistId" INTEGER NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "dataInicio" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dataFim" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'EM_ANDAMENTO',
    "observacoes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "auditorias_checklistId_fkey" FOREIGN KEY ("checklistId") REFERENCES "checklists" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "auditorias_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_auditorias" ("checklistId", "createdAt", "dataFim", "dataInicio", "id", "observacoes", "status", "updatedAt", "usuarioId") SELECT "checklistId", "createdAt", "dataFim", "dataInicio", "id", "observacoes", "status", "updatedAt", "usuarioId" FROM "auditorias";
DROP TABLE "auditorias";
ALTER TABLE "new_auditorias" RENAME TO "auditorias";
CREATE TABLE "new_checklists" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_checklists" ("ativo", "createdAt", "descricao", "id", "nome", "updatedAt") SELECT "ativo", "createdAt", "descricao", "id", "nome", "updatedAt" FROM "checklists";
DROP TABLE "checklists";
ALTER TABLE "new_checklists" RENAME TO "checklists";
CREATE TABLE "new_perguntas" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "checklistId" INTEGER NOT NULL,
    "texto" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "obrigatoria" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "perguntas_checklistId_fkey" FOREIGN KEY ("checklistId") REFERENCES "checklists" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_perguntas" ("checklistId", "createdAt", "id", "obrigatoria", "ordem", "texto", "updatedAt") SELECT "checklistId", "createdAt", "id", "obrigatoria", "ordem", "texto", "updatedAt" FROM "perguntas";
DROP TABLE "perguntas";
ALTER TABLE "new_perguntas" RENAME TO "perguntas";
CREATE TABLE "new_respostas" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "auditoriaId" INTEGER NOT NULL,
    "perguntaId" INTEGER NOT NULL,
    "tipoRespostaId" INTEGER NOT NULL,
    "observacao" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "respostas_auditoriaId_fkey" FOREIGN KEY ("auditoriaId") REFERENCES "auditorias" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "respostas_perguntaId_fkey" FOREIGN KEY ("perguntaId") REFERENCES "perguntas" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "respostas_tipoRespostaId_fkey" FOREIGN KEY ("tipoRespostaId") REFERENCES "tipos_resposta" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_respostas" ("auditoriaId", "createdAt", "id", "observacao", "perguntaId", "tipoRespostaId", "updatedAt") SELECT "auditoriaId", "createdAt", "id", "observacao", "perguntaId", "tipoRespostaId", "updatedAt" FROM "respostas";
DROP TABLE "respostas";
ALTER TABLE "new_respostas" RENAME TO "respostas";
CREATE UNIQUE INDEX "respostas_auditoriaId_perguntaId_key" ON "respostas"("auditoriaId", "perguntaId");
CREATE TABLE "new_tipos_resposta" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "codigo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_tipos_resposta" ("ativo", "codigo", "createdAt", "descricao", "id", "updatedAt") SELECT "ativo", "codigo", "createdAt", "descricao", "id", "updatedAt" FROM "tipos_resposta";
DROP TABLE "tipos_resposta";
ALTER TABLE "new_tipos_resposta" RENAME TO "tipos_resposta";
CREATE UNIQUE INDEX "tipos_resposta_codigo_key" ON "tipos_resposta"("codigo");
CREATE TABLE "new_usuarios" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_usuarios" ("ativo", "createdAt", "email", "id", "nome", "senha", "updatedAt") SELECT "ativo", "createdAt", "email", "id", "nome", "senha", "updatedAt" FROM "usuarios";
DROP TABLE "usuarios";
ALTER TABLE "new_usuarios" RENAME TO "usuarios";
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
