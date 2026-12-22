// Deletes the users (and their todos) that the Playwright E2E tests created.
// Only emails ending with "@e2e.test" are touched, real users are never deleted.
// Run from the back folder: node --env-file=.env scripts/cleanupE2E.js
import mongoose from "mongoose";
import User from "../models/userModels.js";
import Todo from "../models/todoModels.js";

const DB_URL = process.env.DB_URL.replace(
  "<db_username>",
  process.env.DB_USER,
).replace("<db_password>", process.env.DB_PASS);

await mongoose.connect(DB_URL);

const users = await User.find({ email: /@e2e\.test$/ }, "_id");
const ids = users.map((user) => user._id);

const todos = await Todo.deleteMany({ userId: { $in: ids } });
const deleted = await User.deleteMany({ _id: { $in: ids } });

console.log(`E2E cleanup: ${deleted.deletedCount} users, ${todos.deletedCount} todos`);

await mongoose.disconnect();
