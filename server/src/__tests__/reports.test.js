// this will prove the middlewares are working and blocking access to the reports route when no token is provided
import request from "supertest";
import app from "../app.js";

    describe("Reports - Auth required", () => {
    it("returns 401 when no token provided", async () => {
        const res = await request(app).get("/api/reports/compliance");
        expect(res.statusCode).toBe(401);
        expect(res.body).toHaveProperty("error");
    });
    });