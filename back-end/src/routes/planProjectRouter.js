import express from "express"
import { authToken } from "../middlewares/authToken.js"
import { PlanProjectController } from "../controllers/planProjectController.js"
import { createSchemas } from "../schemas/planProjectShemas.js"
import validator from "../middlewares/validate.js"

export const PlanProjectRouter = express.Router()

//rota de planejamento do projeto a partir da ideia
PlanProjectRouter.post('/', authToken, validator(createSchemas), PlanProjectController.create)
