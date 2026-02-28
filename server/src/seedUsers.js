import bcrypt from "bcrypt";
import { prisma } from "./utils/prisma.js";

async function main() { //main function
    const users = [
        { email: "admin@permitflow.com", password: "password", role: "ADMIN", name: "Admin User" },
        { email: "pm@permitflow.com", password: "password", role: "PM", name: "PM User" },
        { email: "viewer@permitflow.com", password: "password", role: "VIEWER", name: "Viewer User" },
    ];

    for (const u of users) {
        const passwordHash = await bcrypt.hash(u.password, 10);

        // upsert will nowmake it safe to run this script many time now
        await prisma.user.upsert({
        where: { email: u.email },
        update: { role: u.role, name: u.name, passwordHash },
        create: { email: u.email, role: u.role, name: u.name, passwordHash },
        });
    }

    console.log("Seeded demo users (admin/pm/viewer)");
    }

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });