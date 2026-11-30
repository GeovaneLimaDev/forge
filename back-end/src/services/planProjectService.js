import { conn } from "../config/database.js"
import { AppError } from "../config/error.js"
import { AiService } from "./aiService.js"
import { aiPlanSchemas } from "../schemas/planProjectShemas.js"
import { createProject } from "../repositories/projectRepository.js"
import { createDoc } from "../repositories/documentationRepository.js"
import { createFeatures } from "../repositories/featureRepository.js"

export class PlanProjectService {
    //planeja o projeto a partir da ideia enviada
    static async create(body, userId) {
        //pedindo o plano para a ia e validando o retorno
        const plan = await this.generatePlan(body.idea)

        //criando objeto do novo projeto
        const project = {
            name: plan.name,
            description: plan.description,
            deadline: body.deadline,
            UserId: userId,
            status: "TO_DO"
        }

        const transaction = await conn.transaction()
        try {
            //enviando dados para o banco
            const projectDB = await createProject(project, transaction)

            //criando documentação do projeto
            const documentation = {
                title: plan.documentation.title,
                content: `## Ideia original\n${body.idea.trim()}\n\n${plan.documentation.content}`,
                UserId: userId,
                ProjectId: projectDB.id
            }
            const documentationDB = await createDoc(documentation, transaction)

            //criando as funcionalidades do projeto
            const features = plan.features.map((feature) => {
                return {
                    name: feature.name,
                    description: feature.description,
                    status: "FEATURE",
                    ProjectId: projectDB.id,
                    UserId: userId
                }
            })
            const featureDB = await createFeatures(features, transaction)

            await transaction.commit()

            //retornando mensagem de sucesso para usuário
            return {
                message: "Projeto planejado!",
                project: projectDB,
                documentation: documentationDB,
                features: featureDB
            }
        } catch (err) {
            await transaction.rollback()
            console.log(err)
            throw new AppError('Algo deu errado, tente novamente mais tarde!', 500, 'INTERNAL_PROBLEM')
        }
    }

    //pede o plano e valida o json; se vier inválido, tenta uma segunda vez
    static async generatePlan(idea) {
        try {
            const raw = await AiService.planProject(idea)
            return this.validatePlan(raw)
        } catch (err) {
            if(err.code !== "AI_INVALID_RESPONSE") {
                throw err
            }
        }

        //segunda tentativa quando o retorno da ia vem inválido
        const raw = await AiService.planProject(idea)
        return this.validatePlan(raw)
    }

    //validando o json retornado pela ia
    static validatePlan(raw) {
        const result = aiPlanSchemas.safeParse(raw)
        if(!result.success) {
            console.log(result.error.issues)
            throw new AppError('A IA retornou um plano inválido, tente novamente.', 502, 'AI_INVALID_RESPONSE')
        }
        return result.data
    }
}
