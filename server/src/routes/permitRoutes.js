//This will secure the CRUD routes for the permits.
//Admin can access all permits, PM can only access their own, and viewer is read-only

import express from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../utils/prisma.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router(); // will make a instance for the router

async function ensureProjectOwnership(req, res, next) {
    if (req.user.role === 'ADMIN') return next(); //admin is always allowed

    if (req.user.role === 'VIEWER') { //viewers are on read-only access
        return res.status(403).json({ error: 'Forbidden: Viewers cannot modify permits' });
    }


    // Project manage does have to own the project
    const project = await prisma.project.findUnique({ where: { id: req.body.projectId || req.params.projectId } }); 

    if (!project) return res.status(404).json({ error: 'Project not found' });

    if (project.ownerId !== req.user.id) {
        return res.status(403).json({ error: 'Forbidden: PMs can only modify permits for their own projects' });
    }

    return next();
}

//Get /api/ permits -  list all permits read only
router.get('/', requireAuth, async (req, res) => { //include the project info for UI tables
    const permits = await prisma.permit.findMany({
        include: { project: true }, orderBy: { createdAt: 'desc' }
    });
    return res.json(permits);
});

// A POST /api/permits = this will be to create a permit, only PM and Admin
router.post(
    '/',
    requireAuth,
    (req, res, next) => {
        if (req.user.role === 'VIEWER') return res.status(403).json({ error: 'Forbidden: Viewers cannot create permits' });
        return next();
    },

    // rules for the validation
    body("projectId").notEmpty().withMessage("Project ID is needed"),
    body("type").isIn(['BUILDING', 'ELECTRICAL', 'PLUMBING']).withMessage("Invalid type of permit"),
    body("permitNumber").trim().notEmpty().withMessage("Permit number is required"),
    body("issuedDate").isISO8601().withMessage("Issued date must be a valid date"),
    body("expirationDate").isISO8601().withMessage("Expiration date must be a valid date"),
    
    ensureProjectOwnership, //this will check if the PM is trying to create a permit for their own project
    async (req, res) => {
        const errors = validationResult(req); //Validation errors will be handled here
        if (!errors.isEmpty()) { //if any errors are found, return them 
            return res.status(400).json({ errors: errors.array() 
            });
            
        const permit = await prisma.permit.create({
            data: {
                projectId: req.body.projectId,
                type: req.body.type,
                permitNumber: req.body.permitNumber,
                status: req.body.status || 'ACTIVE',
                issuedDate: new Date(req.body.issuedDate),
                expirationDate: new Date(req.body.expirationDate),
                notes: req.body.note || null
            }
        });

        return res.status(201).json(permit);
    }}
);

// PUT /api/permits/:id - update permit, only by Admin or PM
router.put(
    '/:id',
    requireAuth,
    async (req, res, next) => {
        if (req.user.role === 'VIEWER') return res.status(403).json({ error: 'Forbidden: Viewers cannot update permits' });
        return next();
    },
    async (req, res) => { //looks for any existing permit
        const existing = await prisma.permit.findUnique({ where: { id: req.params.id } });
        if (!existing) return res.status(404).json({ error: 'Permit was not found' });
    

        if (req.user.role === 'PM') { //if the user is a PM, checks via permit's project
            const project = await prisma.project.findUnique({ where: { id: existing.projectId } });

            if (!project || project.ownerId !== req.user.id) {
                return res.status(403).json({ error: 'Forbidden: PMs can only update permits for their own projects' });
            }
        }
        
        // update the permit with the new values
        const updated = await prisma.permit.update({
            where: { id: req.params.id },
            data: {
                type: req.body.type ?? existing.type,
                permitNumber: req.body.permitNumber ?? existing.permitNumber,
                status: req.body.status ?? existing.status,
                issuedDate: req.body.issuedDate ? new Date(req.body.issuedDate) : existing.issuedDate,
                expirationDate: req.body.expirationDate ? new Date(req.body.expirationDate) : existing.expirationDate,
                notes: req.body.notes ?? existing.notes
            }
        });
        return res.json(updated);
    }  
);

// Delete /api/permits/:id - delete a permit, only can be done with PM or Admin
router.delete(
    '/:id', requireAuth, async (req, res) => {
        if (req.user.role === 'VIEWER') return res.status(403).json({ error: 'Forbidden: Viewers cannot delete permits' });

        const existing = await prisma.permit.findUnique({ where: { id: req.params.id } });
        if (!existing) return res.status(404).json({ error: 'Permit was not found' });

        //User is confirmed through the project, PM only
        if (req.user.role === 'PM') {
            const project = await prisma.project.findUnique({ where: { id: existing.projectId } });

            if (!project || project.ownerId !== req.user.id) {
                return res.status(403).json({ error: 'Forbidden: PMs can only delete permits for their own projects' });
            }
        }
        
        await prisma.permit.delete({ where: { id: req.params.id } });
        return res.json({ message: 'Permit deleted successfully' });
    }
);

export default router;

