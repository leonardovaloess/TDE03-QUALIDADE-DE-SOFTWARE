const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  // Limpar dados existentes
  await prisma.resposta.deleteMany();
  await prisma.auditoria.deleteMany();
  await prisma.pergunta.deleteMany();
  await prisma.checklist.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.tipoResposta.deleteMany();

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
      nome: "João Silva",
      email: "joao@example.com",
      senha: "123456", // Em produção, usar hash
    },
  });

  const usuario2 = await prisma.usuario.create({
    data: {
      nome: "Maria Santos",
      email: "maria@example.com",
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
