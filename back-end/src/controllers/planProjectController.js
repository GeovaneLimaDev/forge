import { PlanProjectService } from "../services/planProjectService.js"

export class PlanProjectController {
    //rota de planejamento do projeto a partir da ideia
    static async create(req, res, next) {
        try {
            const result = await PlanProjectService.create(req.body, req.userId)
            res.status(200).json(result)
        } catch (err) {
            next(err)
        }
    }
}
