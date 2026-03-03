// auth.test.js - Tests for the authentication routes, the login validation. Uses Jest and Supertest for testing
import request from "supertest"; // HTTP request library
import app from "../app.js"; 

    describe("Auth - Login validation", () => {
    test("returns 400 when password is missing", async () => {
        const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "admin@permitflow.com" });

        expect(res.statusCode).toBe(400);

        // express-validator format
        expect(res.body).toHaveProperty("errors");
        expect(Array.isArray(res.body.errors)).toBe(true);
        expect(res.body.errors[0]).toHaveProperty("msg");
        expect(res.body.errors[0].msg).toMatch(/password is required/i);
    });
});