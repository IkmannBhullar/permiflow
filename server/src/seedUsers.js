import bcrypt from "bcrypt";
import { prisma } from "./utils/prisma.js";

async function main() { //main function fro seeding
  const password = "password"; // the login password for all users 
    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.upsert({ //create an admin
        where: { email: "admin@permitflow.com" },
        update: {
            name: "Admin User",
            role: "ADMIN",
            passwordHash,
        },
        create: {
            name: "Admin User",
            email: "admin@permitflow.com",
            role: "ADMIN",
            passwordHash,
        },
    });

    await prisma.user.upsert({ //create a project manager
        where: { email: "pm@permitflow.com" },
        update: {
            name: "PM User",
            role: "PM",
            passwordHash,
        },
        create: {
            name: "PM User",
            email: "pm@permitflow.com",
            role: "PM",
            passwordHash,
        },
    });

    await prisma.user.upsert({ //create a viewer
        where: { email: "viewer@permitflow.com" },
        update: {
            name: "Viewer User",
            role: "VIEWER",
            passwordHash,
        },
            create: {
            name: "Viewer User",
            email: "viewer@permitflow.com",
            role: "VIEWER",
            passwordHash,
            },
        });

    console.log("✅ Demo users created:"); //confirm users created
    console.log("admin@permitflow.com / password");
    console.log("pm@permitflow.com / password");
    console.log("viewer@permitflow.com / password");
    }

main()
    .catch((e) => {
        console.error(e);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });