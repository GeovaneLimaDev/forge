import './config/env.js'
import { app } from "./app.js";
import { conn } from "./config/database.js";

conn.sync().then(() => {
    app.listen(process.env.PORT_BACK_END, () => {
        console.log('Server rodando!')
    })
}).catch((err) => {
    console.log(err)
}) 