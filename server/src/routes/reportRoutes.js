// This file will generate the reports needed. Task 3
//Report inlcudes title, data and time, multipel col and rows
//Only two types for expring permits within 30 days and expired inspections

import express from 'express';
import { prisma } from '../utils/prisma.js';
import { requireAuth } from '../middleware/requireAuth.js';

import { BuildingPermit, ElectricalPermit, PlumbingPermit } from '../models/Permit.js'; // fetches the models for the permits

const router = express.Router();

// create the right permit subclasses based on the type of permit
function createPermitObject(permitRow) {

    const payload = { // builds the common payload for all permit types
        permitNumber: permitRow.permitNumber,
        type: permitRow.type,
        status: permitRow.status,
        issuedDate: permitRow.issuedDate,
        expirationDate: permitRow.expirationDate
    };

    // Based on the type of permit, choose the subclass
    if (permitRow.type === 'BUILDING') return new BuildingPermit(payload);
    if (permitRow.type === 'ELECTRICAL') return new ElectricalPermit(payload);

    return new PlumbingPermit(payload);
}

// Get api/reports/compliance
router.get('/compliance', requireAuth, async (req, res) => {

    //report metadata from the rubric requirement
    const title = "PermitFlow Compliance Report";
    const generatedAt = new Date().toISOString(); // a Date - time stamp

    const now = new Date();
    const in30 = new Date();
    in30.setDate(now.getDate() + 30); // calculates the date 30 days from now

    const expiringPermits = await prisma.permit.findMany({ // any permits that expire in 30-day not closed yet
        where: {
            expirationDate: { gte: now, lte: in30 },
            status: { in: ["ACTIVE", "EXPIRED"] } 
        },

        include: { 
            project: true
        },

        orderBy: { expirationDate: 'asc' }
    });

    const expiringRows = expiringPermits.map((p) => {
        const permitObj = createPermitObject(p); //instance for subclass

        return {
            projectName: p.project.name,
            projectAddress: `${p.project.address}, ${p.project.city}, ${p.project.state}`,
            permitType: p.type,
            permitNumber: permitObj.getPermitNumber(),
            status: p.status,
            expirationDate: p.expirationDate,
            daysRemaining: permitObj.getDaysRemaining(),
            checklistPreview: permitObj.getChecklistPreview().join(' | ')
        };
    });

    const overdueInspections = await prisma.inspection.findMany({ // inspections that are over due date, also not closed yet
        where: {
            OR: [
                { status: "OVERDUE" },
                { AND: [{ status: "SCHEDULED" }, { scheduledDate: { lt: now } }] }
            ]
        },
        include: {
            project: true
        },
        orderBy: { scheduledDate: 'asc' }
    });

    const overdueRows = overdueInspections.map((i) => ({
        projectName: i.project.name,
        projectAddress: `${i.project.address}, ${i.project.city}, ${i.project.state}`,
        inspectionType: i.type,
        status: i.status,
        scheduledDate: i.scheduledDate,
        inspectorName: i.inspectorName || "N/A"
}));
    // will return a single payload that includes everything 
    return res.json({
        title, generatedAt, 
        expiringPermits: expiringRows,
        overdueInspections: overdueRows
    });
});

export default router;