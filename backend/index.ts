import "dotenv/config";
import app from "./src/app.js";

const port = Number.parseInt(process.env.APP_PORT ?? "5000", 10);

app.listen(port, () => {
  console.info(`Server is listening on ${port}`);
});