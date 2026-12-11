// Local development entry point only. Vercel imports app.ts without opening a TCP port.
import { existsSync } from "node:fs";
if (existsSync(".env")) process.loadEnvFile(".env");
import app from "./app.js";

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`Server running on port ${port}`));
