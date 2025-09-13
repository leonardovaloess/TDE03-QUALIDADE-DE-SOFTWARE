const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  // Limpar dados existentes na ordem correta
  await prisma.comunicacaoNC.deleteMany();
  await prisma.historicoNC.deleteMany();
  await prisma.escalonamentoNC.deleteMany();
  await prisma.naoConformidade.deleteMany();
  await prisma.resposta.deleteMany();
  await prisma.auditoria.deleteMany();
  await prisma.pergunta.deleteMany();
  await prisma.checklist.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.tipoResposta.deleteMany();
  await prisma.configuracaoEscalonamento.deleteMany();

  // Criar configurações de escalonamento
  await prisma.configuracaoEscalonamento.createMany({
    data: [
      {
        nivel: 1,
        tempoLimite: 24, // 24 horas
        responsaveis: JSON.stringify([
          "supervisor@empresa.com",
          "coordenador@empresa.com",
        ]),
        emailTemplate: "Template de escalonamento nível 1",
      },
      {
        nivel: 2,
        tempoLimite: 48, // 48 horas
        responsaveis: JSON.stringify([
          "gerente@empresa.com",
          "diretor@empresa.com",
        ]),
        emailTemplate: "Template de escalonamento nível 2",
      },
      {
        nivel: 3,
        tempoLimite: 72, // 72 horas
        responsaveis: JSON.stringify(["diretoria@empresa.com"]),
        emailTemplate: "Template de escalonamento nível 3 - CRÍTICO",
      },
    ],
  });

  // Criar tipos de resposta
  const tipoSim = await prisma.tipoResposta.create({
    data: {
      codigo: "SIM",
      descricao: "Sim",
    },
  });

  const tipoNao = await prisma.tipoResposta.create({
    data: {
      codigo: "NAO",
      descricao: "Não",
    },
  });

  const tipoNA = await prisma.tipoResposta.create({
    data: {
      codigo: "NA",
      descricao: "Não Aplicável",
    },
  });

  // Criar usuários de exemplo
  const usuario1 = await prisma.usuario.create({
    data: {
      nome: "Leonardo Valões",
      email: "leonardo@gmail.com",
      senha: "123456", // Em produção, usar hash
    },
  });

  const usuario2 = await prisma.usuario.create({
    data: {
      nome: "Erick Werner",
      email: "erick@gmail.com",
      senha: "123456", // Em produção, usar hash
    },
  });

  // Criar checklist de exemplo
  const checklistQualidade = await prisma.checklist.create({
    data: {
      nome: "Checklist de Qualidade de Software",
      descricao:
        "Verificação da qualidade do código e processo de desenvolvimento",
      perguntas: {
        create: [
          {
            texto: "O código segue os padrões de nomenclatura definidos?",
            ordem: 1,
            obrigatoria: true,
          },
          {
            texto: "Existe documentação adequada para o código?",
            ordem: 2,
            obrigatoria: true,
          },
          {
            texto: "Os testes unitários cobrem pelo menos 80% do código?",
            ordem: 3,
            obrigatoria: true,
          },
          {
            texto: "O código possui tratamento adequado de erros?",
            ordem: 4,
            obrigatoria: true,
          },
          {
            texto: "Foi realizada revisão de código (code review)?",
            ordem: 5,
            obrigatoria: false,
          },
          {
            texto: "O código está otimizado para performance?",
            ordem: 6,
            obrigatoria: false,
          },
          {
            texto: "As práticas de segurança foram implementadas?",
            ordem: 7,
            obrigatoria: true,
          },
          {
            texto: "O código segue os princípios SOLID?",
            ordem: 8,
            obrigatoria: false,
          },
        ],
      },
    },
  });

  console.log("Seed executado com sucesso!");
  console.log("Configurações de escalonamento criadas (3 níveis)");
  console.log(
    `Tipos de Resposta criados: SIM (${tipoSim.id}), NAO (${tipoNao.id}), NA (${tipoNA.id})`
  );
  console.log(`Usuário 1: ${usuario1.nome} (${usuario1.email})`);
  console.log(`Usuário 2: ${usuario2.nome} (${usuario2.email})`);
  console.log(
    `Checklist: ${checklistQualidade.nome} (${checklistQualidade.id})`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
