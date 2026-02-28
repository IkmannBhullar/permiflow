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

router.post("/", requireAuth, async (req, res) => {
    try {
    const { name, address, city, state } = req.body;

    if (!name?.trim() || !address?.trim() || !city?.trim() || !state?.trim()) { //require all fields for the project
        return res.status(400).json({ error: "Name, Address, City, and State are all required fields" });
    }

    if (state.trim().length < 2 || state.trim().length > 2) { //will ensure the state is a 2 letter code
        return res.status(400).json({ error: "State must be a 2-letter code (e.g., WA)." });
    }

    const project = await prisma.project.create({
        data: {
            name,
            address,
            city,
            state,
            ownerId: req.user.id,
        },
    });

    return res.status(201).json(project);

    } catch (err) {
        console.error("CREATE PROJECT ERROR:", err);
        return res.status(500).json({ error: err.message || "Failed to create project" });
    }
});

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

    await prisma.permit.deleteMany({ where: { projectId: req.params.id } });
    await prisma.inspection.deleteMany({ where: { projectId: req.params.id } });
    await prisma.project.delete({ where: { id: req.params.id } });
    
    return res.json({ message: 'Project deleted successfully' });
    } 
);

export default router;

