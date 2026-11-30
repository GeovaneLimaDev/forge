import { Sequelize } from "sequelize";

export const conn = new Sequelize('forge', process.env.DB_USER_BACK_END, process.env.DB_PASSWORD_BACK_END, {
    host: process.env.DB_HOST_BACK_END,
    dialect: 'mysql'
});

try {
    await conn.authenticate();
} catch (err) {
    console.log(err);
};
