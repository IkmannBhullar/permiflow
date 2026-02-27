// this will provide a search functionality wiht results of multi-rows
// A user can search by project name, address, city, permint number, and type

import express from 'express';
import { prisma } from '../utils/prisma.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();

// GET api/search
router.get('/', requireAuth, async (req, res) => {

    const q = (req.query.q || '').toString().trim(); // read the query string
    const qUpper = (req.query.q || '').toString().trim();

    const permitTypeFilters = ["BUILDING", "ELECTRICAL", "PLUMBING"]; //allowed permit types
    const isPermitType = permitTypeFilters.includes(qUpper); //check if the query is a permit type

    if (!q) { //if the search is empty, an empty array will be returned
        return res.json({ query: q, results: [] });
    }

    if (q.length < 2) { //if the search is less than 3 characters, an empty array will be returned
        return res.status(400).json({ error: "Search must be at least 2 characters" });
    }

    //Search for projects and permits (multi row) and Prisma contains will give parital mathcing as an option
    const results = await prisma.project.findMany({
        where: {
            OR: [
                { name: { contains: q, mode: 'insensitive' } },
                { address: { contains: q, mode: 'insensitive' } },
                { city: { contains: q, mode: 'insensitive' } },
                
                { permits: {
                    some: {
                        OR: [
                            { permitNumber: { contains: q, mode: 'insensitive' } },
                            ...(isPermitType ? [{ type: { equals: qUpper } }] : [])
                        ]
                    }
                }}
            ]
        },
        include: { permits: true, inspections: true },
        orderBy: { createdAt: 'desc' }
    });

    return res.json({ query: q, results }); //Results will be returned with original query for reference 
});

export default router;