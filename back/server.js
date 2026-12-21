import app from "./app.js";
import mongoose from "mongoose";

const PORT = process.env.PORT;

const DB_URL = process.env.DB_URL.replace(
  "<db_username>>",
  process.env.DB_USER,
).replace("<db_password>", process.env.DB_PASS);

mongoose
  .connect(DB_URL)
  .then(() => console.log("Connected to the database"))
  .catch((error) => console.log(error));

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
