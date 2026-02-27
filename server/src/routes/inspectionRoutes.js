// Scures CRUD routes for inspections 
//Admin have full access, PM only access their own, and viewer can only read

import express from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../utils/prisma.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router(); //will make a instance for the router

//Get /api/inspectiosn
router.get( //really gets teh read only list
    '/',
    requireAuth,
    async (req, res) => {
        const inspections = await prisma.inspection.findMany({
            include: { project: true }, orderBy: { createdAt: 'desc' }
        });
        return res.json(inspections);
    });

router.post(
    '/',
    requireAuth,
    (req, res, next) => {
        if (req.user.role === 'VIEWER') return res.status(403).json({ error: 'Forbidden: Viewers cannot create inspections' });
        return next();
    },

    //rules for validation
    body("projectId").notEmpty().withMessage("Project ID is required"),
    body("type").isIn(['BUILDING', 'ELECTRICAL', 'PLUMBING']).withMessage("Invalid type of inspection"),
    body("scheduledAt").isISO8601().withMessage("scheduledAt is required"),
    async (req, res) => {
        //handles validation errors
        const error = validationResult(req); 
        if (!error.isEmpty()) return res.status(400).json({ errors: error.array() });
        
        //If it is the project mananger, ensure that it is their project
        if (req.user.role === 'PM') {
            const project = await prisma.project.findUnique({ where: { id: req.body.projectId } });
            if (!project) return res.status(404).json({ error: 'Project not found' });
            if (project.ownerId !== req.user.id) {
                return res.status(403).json({ error: 'Forbidden: PMs can only create inspections for their own projects' });
            }
        }
    
        const { projectId, type, scheduledAt, status, inspectorName, notes } = req.body;

        if (!projectId || !type || !scheduledAt) {
            return res.status(400).json({ error: "Project, type, and scheduled date/time are required." });
        }

        const sched = new Date(scheduledAt);
            if (Number.isNaN(sched.getTime())) {
            return res.status(400).json({ error: "Scheduled date/time must be a valid date." });
        }

        //if the date is in the past, do not allow
        if (sched < new Date()) {
            return res.status(400).json({ error: "The scheduled date/time must be in the future." });
        }

        const inspection = await prisma.inspection.create({
            data: {
                projectId: req.body.projectId,
                type: req.body.type,
                scheduledAt: new Date(req.body.scheduledAt),
                inspectorName: req.body.inspectorName ?? null,
                status: req.body.status || 'SCHEDULED',
                notes: req.body.notes || null
            }
        });

        return res.status(201).json(inspection);
    }
);

//Put /api/inspections/:id - this will be to update the inspection, only PM and Admin
router.put('/:id', requireAuth, async (req, res) => {
    if (req.user.role === "VIEWER") return res.status(403).json({ error: "Viewers do not have access to edit inspections" });
    
    const existing = await prisma.inspection.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ error: "Inspection is not found" });

    if (req.user.role === "PM") {
        const project = await prisma.project.findUnique({ where: { id: existing.projectId } });
        if (!project || project.ownerId != req.user.userId) {
            return res.status(403).json({ error: "A PM can only edit inspections of their own project" });

        }
    }

    const updated = await prisma.inspection.update({
        where: { id: req.params.id },
        data: {
            type: req.body.type ?? existing.type,
            scheduledAt: req.body.scheduledAt ? new Date(req.body.scheduledAt) : existing.scheduledAt,
            inspectorName: req.body.inspectorName ?? existing.inspectorName,
            status: req.body.status ?? existing.status,
            notes: req.body.notes ?? existing.notes
        }
    });

    return res.json(updated);
    }
);

//Delete /api/inspetions/:id - deletes an api

router.delete("/:id", requireAuth, async (req, res) => {
    if (req.user.role === "VIEWER") return res.status(403).json({ error: "Viewers do not have access to delete inspections" });

    const existing = await prisma.inspection.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ error: "Inspection is not found" });

    //if the user is a pm, this confirms ownership
    if (req.user.role === "PM") {
        const project = await prisma.project.findUnique({ where: { id: existing.projectId } });
        if (!project || project.ownerId != req.user.userId) {
            return res.status(403).json({ error: "A PM can only delete inspections of their own project" });
        }
    }

    await prisma.inspection.delete({ where: { id: req.params.id } });
    return res.json({ message: "Inspection deleted successfully" });
});

export default router;