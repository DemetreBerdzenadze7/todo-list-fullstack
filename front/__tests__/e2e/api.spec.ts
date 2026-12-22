import { expect, test } from "@playwright/test";
import { API, bearer, createTodo, createUser, getToken, newUser } from "./utils";

// Backend tests: every route and every status code, straight over HTTP (no browser)

test.describe("API: sign up (POST /users)", () => {
  test("201 creates a user", async ({ request }) => {
    const res = await request.post(`${API}/users`, { data: newUser() });
    expect(res.status()).toBe(201);
    expect(await res.json()).toEqual({ message: "User created!" });
  });

  test("409 when the email already exists", async ({ request }) => {
    const user = await createUser(request);
    const res = await request.post(`${API}/users`, { data: user });
    expect(res.status()).toBe(409);
    expect((await res.json()).message).toBe("Email already exists!");
  });

  test("409 also when the same email is written with capital letters", async ({ request }) => {
    const user = await createUser(request);
    const res = await request.post(`${API}/users`, {
      data: { ...user, email: user.email.toUpperCase() },
    });
    expect(res.status()).toBe(409);
  });

  for (const field of ["name", "email", "password"] as const) {
    test(`400 when ${field} is missing`, async ({ request }) => {
      const data: Record<string, string> = { ...newUser() };
      delete data[field];
      const res = await request.post(`${API}/users`, { data });
      expect(res.status()).toBe(400);
      expect((await res.json()).message).toBe("Please fill all inputs!");
    });

    test(`400 when ${field} is only spaces`, async ({ request }) => {
      const res = await request.post(`${API}/users`, { data: { ...newUser(), [field]: "   " } });
      expect(res.status()).toBe(400);
    });
  }

  test("400 when the password is shorter than 6", async ({ request }) => {
    const res = await request.post(`${API}/users`, { data: { ...newUser(), password: "12345" } });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe("Password's minimum length must be 6");
  });

  test("a password of exactly 6 characters is accepted", async ({ request }) => {
    const res = await request.post(`${API}/users`, { data: { ...newUser(), password: "123456" } });
    expect(res.status()).toBe(201);
  });
});

test.describe("API: sign in (POST /users/signIn)", () => {
  test("200 returns a token and the user without the password", async ({ request }) => {
    const user = await createUser(request);
    const res = await request.post(`${API}/users/signIn`, {
      data: { email: user.email, password: user.password },
    });
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body.token).toEqual(expect.any(String));
    expect(body.message).toBe("Logged in successfully!");
    expect(body.user).toMatchObject({ name: user.name, email: user.email, role: "user" });
    expect(body.user).not.toHaveProperty("password");
  });

  test("works with the email in capital letters too", async ({ request }) => {
    const user = await createUser(request);
    const res = await request.post(`${API}/users/signIn`, {
      data: { email: user.email.toUpperCase(), password: user.password },
    });
    expect(res.status()).toBe(200);
  });

  test("400 when the password is wrong", async ({ request }) => {
    const user = await createUser(request);
    const res = await request.post(`${API}/users/signIn`, {
      data: { email: user.email, password: "wrong-password" },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe("Password is incorrect!");
  });

  test("404 when the user does not exist", async ({ request }) => {
    const res = await request.post(`${API}/users/signIn`, {
      data: { email: newUser().email, password: "secret123" },
    });
    expect(res.status()).toBe(404);
    expect((await res.json()).message).toBe("User not found!");
  });

  test("400 when email or password is missing", async ({ request }) => {
    const res = await request.post(`${API}/users/signIn`, { data: { email: "" } });
    expect(res.status()).toBe(400);
    expect((await res.json()).message).toBe("Please fill all inputs!");
  });
});

test.describe("API: auth middleware", () => {
  test("401 without a token", async ({ request }) => {
    const res = await request.get(`${API}/todos`);
    expect(res.status()).toBe(401);
    expect((await res.json()).message).toBe("Unauthorized");
  });

  test("401 with 'Bearer' but no token after it", async ({ request }) => {
    const res = await request.get(`${API}/todos`, { headers: { Authorization: "Bearer" } });
    expect(res.status()).toBe(401);
  });

  test("401 with a fake token", async ({ request }) => {
    const res = await request.get(`${API}/todos`, { headers: bearer("not.a.real.token") });
    expect(res.status()).toBe(401);
    expect((await res.json()).message).toBe("Invalid token, please sign in again!");
  });

  test("401 when someone changes the token (signature no longer matches)", async ({ request }) => {
    const token = await getToken(request, await createUser(request));
    const [header, payload] = token.split(".");
    const res = await request.get(`${API}/todos`, {
      headers: bearer(`${header}.${payload}.fakesignature`),
    });
    expect(res.status()).toBe(401);
  });
});

test.describe("API: todos", () => {
  test("GET returns [] for a new user", async ({ request }) => {
    const token = await getToken(request, await createUser(request));
    const res = await request.get(`${API}/todos`, { headers: bearer(token) });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual([]);
  });

  test("POST 201 creates a todo for this user, not completed", async ({ request }) => {
    const token = await getToken(request, await createUser(request));
    const res = await request.post(`${API}/todos`, {
      data: { task: "Write E2E tests" },
      headers: bearer(token),
    });
    expect(res.status()).toBe(201);

    const body = await res.json();
    expect(body.message).toBe("New task is added!");
    expect(body.newTodo).toMatchObject({ task: "Write E2E tests", completed: false });
    expect(body.newTodo._id).toEqual(expect.any(String));
    expect(body.newTodo.createdAt).toEqual(expect.any(String));
  });

  test("POST ignores userId and completed sent in the body", async ({ request }) => {
    const token = await getToken(request, await createUser(request));
    const res = await request.post(`${API}/todos`, {
      data: { task: "Sneaky", userId: "64b000000000000000000000", completed: true },
      headers: bearer(token),
    });
    const { newTodo } = await res.json();
    expect(newTodo.userId).not.toBe("64b000000000000000000000");
    expect(newTodo.completed).toBe(false);
  });

  test("POST 400 for an empty or spaces-only task", async ({ request }) => {
    const token = await getToken(request, await createUser(request));
    for (const task of ["", "   "]) {
      const res = await request.post(`${API}/todos`, { data: { task }, headers: bearer(token) });
      expect(res.status()).toBe(400);
      expect((await res.json()).message).toBe("Please fill the task field");
    }
  });

  test("PATCH changes only what was sent", async ({ request }) => {
    const token = await getToken(request, await createUser(request));
    const todo = await createTodo(request, token, "Original");

    const done = await request.patch(`${API}/todos/${todo._id}`, {
      data: { completed: true },
      headers: bearer(token),
    });
    expect(done.status()).toBe(200);
    expect((await done.json()).todo).toMatchObject({ task: "Original", completed: true });

    const renamed = await request.patch(`${API}/todos/${todo._id}`, {
      data: { task: "Renamed" },
      headers: bearer(token),
    });
    expect((await renamed.json()).todo).toMatchObject({ task: "Renamed", completed: true });
  });

  test("PATCH 400 for an empty or spaces-only task", async ({ request }) => {
    const token = await getToken(request, await createUser(request));
    const todo = await createTodo(request, token, "Keep me");

    for (const task of ["", "   "]) {
      const res = await request.patch(`${API}/todos/${todo._id}`, {
        data: { task },
        headers: bearer(token),
      });
      expect(res.status(), `task: "${task}"`).toBe(400);
      expect((await res.json()).message).toBe("Please fill the task field");
    }

    const list = await (await request.get(`${API}/todos`, { headers: bearer(token) })).json();
    expect(list[0].task).toBe("Keep me");
  });

  test("PATCH with only completed still works (task is optional)", async ({ request }) => {
    const token = await getToken(request, await createUser(request));
    const todo = await createTodo(request, token, "Toggle only");
    const res = await request.patch(`${API}/todos/${todo._id}`, {
      data: { completed: true },
      headers: bearer(token),
    });
    expect(res.status()).toBe(200);
    expect((await res.json()).todo).toMatchObject({ task: "Toggle only", completed: true });
  });

  test("DELETE 200, then 404 the second time", async ({ request }) => {
    const token = await getToken(request, await createUser(request));
    const todo = await createTodo(request, token, "Delete me");

    const first = await request.delete(`${API}/todos/${todo._id}`, { headers: bearer(token) });
    expect(first.status()).toBe(200);
    expect((await first.json()).message).toBe("Todo deleted!");

    const second = await request.delete(`${API}/todos/${todo._id}`, { headers: bearer(token) });
    expect(second.status()).toBe(404);
  });

  test("400 'Invalid id!' for an id that is not an ObjectId", async ({ request }) => {
    const token = await getToken(request, await createUser(request));
    const patch = await request.patch(`${API}/todos/abc`, {
      data: { completed: true },
      headers: bearer(token),
    });
    const del = await request.delete(`${API}/todos/abc`, { headers: bearer(token) });
    expect(patch.status()).toBe(400);
    expect(del.status()).toBe(400);
    expect((await del.json()).message).toBe("Invalid id!");
  });

  test("users can't see, change or delete each other's todos", async ({ request }) => {
    const tokenA = await getToken(request, await createUser(request));
    const tokenB = await getToken(request, await createUser(request));
    const todoA = await createTodo(request, tokenA, "A's secret task");

    const listB = await request.get(`${API}/todos`, { headers: bearer(tokenB) });
    expect(await listB.json()).toEqual([]);

    const patch = await request.patch(`${API}/todos/${todoA._id}`, {
      data: { task: "hacked" },
      headers: bearer(tokenB),
    });
    expect(patch.status()).toBe(404);

    const del = await request.delete(`${API}/todos/${todoA._id}`, { headers: bearer(tokenB) });
    expect(del.status()).toBe(404);

    const listA = await (await request.get(`${API}/todos`, { headers: bearer(tokenA) })).json();
    expect(listA).toHaveLength(1);
    expect(listA[0].task).toBe("A's secret task");
  });
});

test.describe("API: CORS", () => {
  test("allows the frontend (localhost:3000)", async ({ request }) => {
    const res = await request.fetch(`${API}/todos`, {
      method: "OPTIONS",
      headers: { Origin: "http://localhost:3000", "Access-Control-Request-Method": "PATCH" },
    });
    expect(res.headers()["access-control-allow-origin"]).toBe("http://localhost:3000");
  });

  test("does not allow other websites", async ({ request }) => {
    const res = await request.fetch(`${API}/todos`, {
      method: "OPTIONS",
      headers: { Origin: "https://evil.example", "Access-Control-Request-Method": "GET" },
    });
    expect(res.headers()["access-control-allow-origin"]).not.toBe("https://evil.example");
  });
});
