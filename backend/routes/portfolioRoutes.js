const express = require('express');
const mongoose = require('mongoose');
const Profile = require('../models/Profile');
const Project = require('../models/Project');
const Timeline = require('../models/Timeline');
const Skill = require('../models/Skill');
const { verifyAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const emitUpdate = (req, section) => {
  if (req.io) {
    req.io.emit('portfolio_updated', { section });
  }
};

const handleRouteError = (res, error) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: 'A record with that unique value already exists.' });
  }
  return res.status(500).json({ message: 'Internal server error.' });
};

// -------------------- Profile (Singleton) --------------------

router.get('/profile', async (req, res) => {
  try {
    const profile = await Profile.findOne().lean();
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found.' });
    }
    return res.status(200).json(profile);
  } catch (error) {
    return handleRouteError(res, error);
  }
});

router.put('/profile', verifyAdmin, async (req, res) => {
  try {
    const updates = { ...(req.body || {}) };
    delete updates.singletonKey;
    delete updates._id;

    const updatedProfile = await Profile.findOneAndUpdate(
      {},
      updates,
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    emitUpdate(req, 'profile');
    return res.status(200).json(updatedProfile);
  } catch (error) {
    return handleRouteError(res, error);
  }
});

// -------------------- Projects --------------------

router.get('/projects', async (req, res) => {
  try {
    const projects = await Project.find().sort({ order: 1, createdAt: -1 }).lean();
    return res.status(200).json(projects);
  } catch (error) {
    return handleRouteError(res, error);
  }
});

router.post('/projects', verifyAdmin, async (req, res) => {
  try {
    const project = await Project.create(req.body || {});
    emitUpdate(req, 'projects');
    return res.status(201).json(project);
  } catch (error) {
    return handleRouteError(res, error);
  }
});

router.patch('/projects/reorder', verifyAdmin, async (req, res) => {
  try {
    const { orderedIds, items } = req.body || {};
    let operations = [];

    if (Array.isArray(orderedIds) && orderedIds.length > 0) {
      for (let index = 0; index < orderedIds.length; index += 1) {
        const id = orderedIds[index];
        if (!isValidObjectId(id)) {
          return res.status(400).json({ message: `Invalid project ID: ${id}` });
        }
        operations.push({
          updateOne: {
            filter: { _id: id },
            update: { $set: { order: index } },
          },
        });
      }
    } else if (Array.isArray(items) && items.length > 0) {
      for (let index = 0; index < items.length; index += 1) {
        const item = items[index] || {};
        const id = item.id || item._id;
        if (!isValidObjectId(id)) {
          return res.status(400).json({ message: `Invalid project ID: ${id}` });
        }
        const orderValue = typeof item.order === 'number' ? item.order : index;
        operations.push({
          updateOne: {
            filter: { _id: id },
            update: { $set: { order: orderValue } },
          },
        });
      }
    } else if (Array.isArray(req.body) && req.body.length > 0) {
      for (let index = 0; index < req.body.length; index += 1) {
        const entry = req.body[index];
        const id = typeof entry === 'string' ? entry : entry && (entry.id || entry._id);
        if (!isValidObjectId(id)) {
          return res.status(400).json({ message: `Invalid project ID: ${id}` });
        }
        const orderValue = typeof entry === 'object' && typeof entry.order === 'number' ? entry.order : index;
        operations.push({
          updateOne: {
            filter: { _id: id },
            update: { $set: { order: orderValue } },
          },
        });
      }
    } else {
      return res.status(400).json({ message: 'Provide orderedIds or items array to reorder projects.' });
    }

    await Project.bulkWrite(operations);
    const updatedProjects = await Project.find().sort({ order: 1, createdAt: -1 }).lean();
    emitUpdate(req, 'projects');
    return res.status(200).json(updatedProjects);
  } catch (error) {
    return handleRouteError(res, error);
  }
});

router.put('/projects/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid project ID.' });
    }

    const updates = { ...(req.body || {}) };
    delete updates._id;

    const updatedProject = await Project.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedProject) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    emitUpdate(req, 'projects');
    return res.status(200).json(updatedProject);
  } catch (error) {
    return handleRouteError(res, error);
  }
});

router.delete('/projects/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid project ID.' });
    }

    const deletedProject = await Project.findByIdAndDelete(id);
    if (!deletedProject) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    emitUpdate(req, 'projects');
    return res.status(200).json({ message: 'Project deleted.', id });
  } catch (error) {
    return handleRouteError(res, error);
  }
});

// -------------------- Timeline --------------------

router.get('/timeline', async (req, res) => {
  try {
    const entries = await Timeline.find().sort({ order: 1, startDate: -1 }).lean();
    return res.status(200).json(entries);
  } catch (error) {
    return handleRouteError(res, error);
  }
});

router.post('/timeline', verifyAdmin, async (req, res) => {
  try {
    const entry = await Timeline.create(req.body || {});
    emitUpdate(req, 'timeline');
    return res.status(201).json(entry);
  } catch (error) {
    return handleRouteError(res, error);
  }
});

router.put('/timeline/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid timeline entry ID.' });
    }

    const updates = { ...(req.body || {}) };
    delete updates._id;

    const updatedEntry = await Timeline.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedEntry) {
      return res.status(404).json({ message: 'Timeline entry not found.' });
    }

    emitUpdate(req, 'timeline');
    return res.status(200).json(updatedEntry);
  } catch (error) {
    return handleRouteError(res, error);
  }
});

router.delete('/timeline/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid timeline entry ID.' });
    }

    const deletedEntry = await Timeline.findByIdAndDelete(id);
    if (!deletedEntry) {
      return res.status(404).json({ message: 'Timeline entry not found.' });
    }

    emitUpdate(req, 'timeline');
    return res.status(200).json({ message: 'Timeline entry deleted.', id });
  } catch (error) {
    return handleRouteError(res, error);
  }
});

// -------------------- Skills --------------------

router.get('/skills', async (req, res) => {
  try {
    const skills = await Skill.find().sort({ order: 1, name: 1 }).lean();
    return res.status(200).json(skills);
  } catch (error) {
    return handleRouteError(res, error);
  }
});

router.post('/skills', verifyAdmin, async (req, res) => {
  try {
    const skill = await Skill.create(req.body || {});
    emitUpdate(req, 'skills');
    return res.status(201).json(skill);
  } catch (error) {
    return handleRouteError(res, error);
  }
});

router.delete('/skills/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid skill ID.' });
    }

    const deletedSkill = await Skill.findByIdAndDelete(id);
    if (!deletedSkill) {
      return res.status(404).json({ message: 'Skill not found.' });
    }

    emitUpdate(req, 'skills');
    return res.status(200).json({ message: 'Skill deleted.', id });
  } catch (error) {
    return handleRouteError(res, error);
  }
});

module.exports = router;
