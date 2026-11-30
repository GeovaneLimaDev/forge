import { z } from "zod";

//regras para o body da rota de planejamento do projeto
export const createSchemas = z.object({
    idea: z.string('Ideia de projeto inválida').min(30, 'Descreva a ideia com pelo menos 30 caracteres').max(4000, 'Limite de caracteres para a ideia do projeto atingido!'),
    deadline: z.string('Prazo inválido!').regex(/^\d{4}-\d{2}-\d{2}$/, 'Parâmetro date inválido, use YYYY-MM-DD').optional()
})

//regras do json que a ia precisa devolver
export const aiPlanSchemas = z.object({
    name: z.string('Nome de projeto inválido').trim().min(3, 'Nome de projeto deve ter mais de 3 caracteres').max(150, 'Limite de caracteres para o nome do projeto atingido!'),
    description: z.string('Descrição inválida').trim().max(255, 'Maximo de caracteres para a descrição do projeto atingido!'),
    documentation: z.object({
        title: z.string('Titulo inválido!').trim().min(3, 'Titulo muito curto!').max(255, 'Máximo de caracteres atingido!'),
        content: z.string('Conteudo inválido').trim().min(1, 'Documentação vazia').max(20000, 'Documentação gerada passou do limite')
    }),
    features: z.array(z.object({
        name: z.string('Funcionalidade inválida!').trim().min(3, 'O nome de uma funcionalidade deve ter o minimo de 3 caracteres').max(255, 'Máximo de caracteres para o nome da funcionalidade foi atingido!'),
        description: z.string('Descrição inválida').trim().max(255, 'Maximo de caracteres para a descrição da funcionalidade atingido!')
    })).min(3, 'O plano precisa de pelo menos 3 funcionalidades').max(8, 'O plano pode ter no máximo 8 funcionalidades')
})
