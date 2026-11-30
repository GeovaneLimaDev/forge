import { AppError } from "../config/error.js"

const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite"

//formato exigido no retorno da ia
const responseSchema = {
    type: "OBJECT",
    properties: {
        name: {
            type: "STRING",
            description: "Nome do projeto, entre 3 e 150 caracteres"
        },
        description: {
            type: "STRING",
            description: "Resumo do projeto com no máximo 255 caracteres"
        },
        documentation: {
            type: "OBJECT",
            properties: {
                title: {
                    type: "STRING",
                    description: "Título da documentação, entre 3 e 255 caracteres"
                },
                content: {
                    type: "STRING",
                    description: "Documentação em markdown, em português, com visão, escopo, funcionalidades e ordem sugerida de implementação"
                }
            },
            required: ["title", "content"]
        },
        features: {
            type: "ARRAY",
            description: "De 3 a 8 funcionalidades iniciais",
            items: {
                type: "OBJECT",
                properties: {
                    name: {
                        type: "STRING",
                        description: "Nome da funcionalidade, entre 3 e 255 caracteres"
                    },
                    description: {
                        type: "STRING",
                        description: "O que a funcionalidade faz, no máximo 255 caracteres"
                    }
                },
                required: ["name", "description"]
            }
        }
    },
    required: ["name", "description", "documentation", "features"]
}

//instruções fixas enviadas para a ia
const systemInstruction = `Você planeja um projeto de software a partir da ideia do usuário.
Escreva em português.
O nome e as descrições precisam ser curtos, porque o banco limita esses campos.
A documentação deve explicar a visão, o escopo, cada funcionalidade e uma ordem sugerida de implementação.
Não invente prazo.`

export class AiService {
    //monta o json enviado para a api do gemini
    static buildPlanBody(idea) {
        const body = {
            systemInstruction: {
                parts: [{ text: systemInstruction }]
            },
            contents: [
                {
                    role: "user",
                    parts: [{ text: idea }]
                }
            ],
            generationConfig: {
                responseMimeType: "application/json",
                responseSchema
            }
        }

        return body
    }

    //envia a ideia e devolve o objeto gerado pela ia
    static async planProject(idea) {
        if(!process.env.GEMINI_API_KEY) {
            throw new AppError('Chave da API do Gemini não configurada', 500, 'AI_NOT_CONFIGURED')
        }

        //enviando a ideia para o gemini
        const body = this.buildPlanBody(idea)
        let response
        try {
            response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
                method: "POST",
                signal: AbortSignal.timeout(45000),
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": process.env.GEMINI_API_KEY
                },
                body: JSON.stringify(body)
            })
        } catch (err) {
            console.log(err)
            throw new AppError('Não foi possível falar com a API do Gemini', 502, 'AI_UNAVAILABLE')
        }

        const data = await response.json().catch(() => null)

        //limite da versão gratuita
        if(response.status === 429) {
            throw new AppError('Limite da versão gratuita do Gemini atingido. Tente novamente em instantes.', 429, 'AI_RATE_LIMIT')
        }
        if(!response.ok) {
            console.log(data)
            throw new AppError('A API do Gemini não conseguiu gerar o plano', 502, 'AI_UNAVAILABLE')
        }

        //lendo só o texto da resposta, sem o raciocínio interno
        const text = data?.candidates?.[0]?.content?.parts
            ?.filter((part) => part.text && !part.thought)
            .map((part) => part.text)
            .join("")

        if(!text) {
            throw new AppError('A IA não retornou um plano', 502, 'AI_INVALID_RESPONSE')
        }

        //transformando o texto em objeto
        try {
            const clean = text.trim().replace(/^```json\s*/i, "").replace(/^```\s*/, "").replace(/```$/, "")
            return JSON.parse(clean)
        } catch (err) {
            console.log(err)
            throw new AppError('A IA retornou um plano inválido', 502, 'AI_INVALID_RESPONSE')
        }
    }
}
