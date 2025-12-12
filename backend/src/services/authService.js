import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { readDb, writeDb } from "../../database/database.js";

const JWT_SECRET = "secret";

export default {
  async register({ username, password, profilePicture }) {
    const data = await readDb();

    // check for existing username
    const existing = data.users.find(u => u.username === username);
    if (existing) {
      const err = new Error("Username already taken");
      err.statusCode = 400;
      throw err;
    }

    const user = {
      id: crypto.randomUUID(),
      username,
      password,
      profilePicture: profilePicture || "",
    };

    data.users.push(user);
    await writeDb(data);

    // return user without password
    return {
      id: user.id,
      username: user.username,
      profilePicture: user.profilePicture,
    };
  },

  async login({ username, password }) {
    const data = await readDb();

    const user = data.users.find(
      u => u.username === username && u.password === password
    );

    if (!user) {
      const err = new Error("Invalid username or password");
      err.statusCode = 401;
      throw err;
    }

    // create token
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        profilePicture: user.profilePicture,
      },
    };
  },
};