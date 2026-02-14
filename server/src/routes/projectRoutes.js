//projectRoutes.js provides a secure CRUD for the projects.
//An admin can manage all projects, PM can only manage projects they have added
//viewers can only read

import express from 'express';
import { body, validationResult } from 'express-validator';
import { prisma } from '../utils/prisma.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router(); //will make a instance for the router

function canAccessProject(user, project) {
    if (user.role === 'ADMIN') return true; //everything is accessible for the admin
    if (user.role === 'PM') return project.ownerId === user.id; // project manager can only work or access their own projects

    return false; //viewers are on read-only access
}

router.get('/', requireAuth, async (req, res) => {
    if (req.user.role === 'ADMIN') {
        const projects = await prisma.project.findMany({ orderBy: { createdAt: 'desc' }}); 
        
        return res.json(projects);
    }

    if (req.user.role === 'PM') { //if PM is in, only show their projects
        const projects = await prisma.project.findMany({ 
            where: { ownerId: req.user.id }, 
            orderBy: { createdAt: 'desc' } });

            return res.json(projects);
    }
    //viewers can only read a list of all projects
    const projects = await prisma.project.findMany({ orderBy: { createdAt: 'desc' } }); 
    return res.json(projects);
});

router.post(
    '/',
    requireAuth,
    (req, res, next) => {
        if (!['ADMIN', 'PM'].includes(req.user.role)) {
            return res.status(403).json({ error: 'Forbidden: Viewers cannot make projects' });
        }
        return next();
    },
    //rules are placed for validation
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("address").trim().notEmpty().withMessage("Address is required"),
    body("city").trim().notEmpty().withMessage("City is required"),
    body("state").trim().notEmpty().withMessage("State is required"),
    async (req, res) => {
        const errors = validationResult(req); //will handle errors with validation
        if (!errors.isEmpty()) { //if any errors are found, return them 
            return res.status(400).json({ errors: errors.array() });

        const ownerId = req.user.id; //the owner is logged in the as user PM or admin and can create

        const project = await prisma.project.create
        ({
            data: {
                name: req.body.name,
                address: req.body.address,
                city: req.body.city,
                state: req.body.state,
                ownerId
            }
        });

        return res.status(201).json(project);
    } }
);

router.put(
    '/:id',
    requireAuth,
    (req, res, next) => {
        if (!['ADMIN', 'PM'].includes(req.user.role)) {
            return res.status(403).json({ error: 'Forbidden: Viewers cannot update projects' });       
        }
        return next();
    },
    async (req, res) => {
        //will find the project first
        const project = await prisma.project.findUnique({ where: { id: (req.params.id) } });

        if (!project) return res.status(404).json({ error: 'Project not found' });

        if (req.user.role === 'PM' && project.ownerId !== req.user.id) {
            return res.status(403).json({ error: 'Forbidden: PMs can only update their own projects' });
        }

        //will allow updating the fields
        const updated = await prisma.project.update({
            where: { id: req.params.id },
            data: {
                name: req.body.name ?? project.name,
                address: req.body.address ?? project.address,
                city: req.body.city ?? project.city,    
                state: req.body.state ?? project.state,
            }
        });

        return res.json(updated);
    }
);

router.delete('/:id', requireAuth, (req, res, next) => {
    if (!['ADMIN', 'PM'].includes(req.user.role)) {
        return res.status(403).json({ error: 'Forbidden: Viewers cannot delete projects' });
    }
    return next();
},
async (req, res) => { //will find the project 
    const project = await prisma.project.findUnique({ where: { id: (req.params.id) } });
    if (!project) return res.status(404).json({ error: 'Project not found' });

    if (req.user.role === 'PM' && project.ownerId !== req.user.id) { //Admin is always allowed , but a Project manager must own the project
        return res.status(403).json({ error: 'Forbidden: PMs can only delete their own projects' });
    }

    await prisma.project.delete({ where: { id: req.params.id } }); //deletes the project

    return res.json({ message: 'Project deleted successfully' });
    } 
);

export default router;

