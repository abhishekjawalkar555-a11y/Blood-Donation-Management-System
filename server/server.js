const dotenv = require("dotenv");
dotenv.config();

const app = require("./app");
const connectDB = require("./src/config/db");

const PORT = process.env.PORT;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log("blood donation server is running!");
        console.log("at http://localhost:" + PORT);
    });
};

startServer().catch((error) => {
    console.error("Failed to start the blood donation server:", error);
    process.exit(1);
});