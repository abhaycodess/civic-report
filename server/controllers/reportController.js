const Report = require('../models/Report');
const Comment = require('../models/Comment');
const User = require('../models/User');

const CATEGORY_KEYWORDS = {
  'Road Damage': ['road', 'pothole', 'crack', 'pavement', 'asphalt', 'sidewalk', 'street damage', 'broken road'],
  'Street Light': ['light', 'lamp', 'dark', 'streetlight', 'pole', 'lighting', 'bulb'],
  'Garbage': ['garbage', 'trash', 'waste', 'litter', 'dump', 'rubbish', 'filth', 'dirty', 'smell'],
  'Water Supply': ['water', 'pipe', 'leak', 'flood', 'drain', 'supply', 'tap', 'plumbing'],
  'Sewage': ['sewer', 'sewage', 'drain', 'overflow', 'manhole', 'stink', 'blocked drain'],
  'Public Safety': ['crime', 'danger', 'unsafe', 'hazard', 'theft', 'violence', 'broken fence', 'graffiti'],
  'Park & Recreation': ['park', 'playground', 'bench', 'tree', 'garden', 'recreation', 'grass', 'field'],
  'Traffic': ['traffic', 'signal', 'sign', 'accident', 'speed', 'congestion', 'jam', 'intersection'],
};

const autoDetectCategory = (title, description) => {
  const text = `${title} ${description}`.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => text.includes(kw))) {
      return category;
    }
  }
  return 'Other';
};

// POST /api/reports
exports.createReport = async (req, res, next) => {
  try {
    const { title, description, latitude, longitude, address, category } = req.body;

    const detectedCategory = category || autoDetectCategory(title, description);

    const images = req.files
      ? req.files.map((f) => ({ url: f.path, publicId: f.filename }))
      : [];

    const report = await Report.create({
      title,
      description,
      category: detectedCategory,
      images,
      location: {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
        address: address || '',
      },
      author: req.user._id,
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { reportsCount: 1 } });

    await report.populate('author', 'name email avatar');

    res.status(201).json({ success: true, report });
  } catch (error) {
    next(error);
  }
};

// GET /api/reports
exports.getReports = async (req, res, next) => {
  try {
    const { status, category, page = 1, limit = 20, lat, lng, radius, search } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Geo filter
    if (lat && lng && radius) {
      filter.location = {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseFloat(radius) * 1000, // km to meters
        },
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Report.countDocuments(filter);

    const reports = await Report.find(filter)
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      reports,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/reports/:id
exports.getReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('author', 'name email avatar')
      .populate({
        path: 'comments',
        populate: { path: 'author', select: 'name avatar role' },
        options: { sort: { createdAt: 1 } },
      });

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    res.json({ success: true, report });
  } catch (error) {
    next(error);
  }
};

// POST /api/reports/:id/upvote
exports.upvoteReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    const userId = req.user._id.toString();
    const alreadyUpvoted = report.upvotes.some((id) => id.toString() === userId);

    if (alreadyUpvoted) {
      report.upvotes = report.upvotes.filter((id) => id.toString() !== userId);
      report.upvoteCount = Math.max(0, report.upvoteCount - 1);
    } else {
      report.upvotes.push(req.user._id);
      report.upvoteCount += 1;
    }

    await report.save();

    res.json({
      success: true,
      upvoteCount: report.upvoteCount,
      upvoted: !alreadyUpvoted,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/reports/:id/comment
exports.addComment = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    const comment = await Comment.create({
      text: req.body.text,
      author: req.user._id,
      report: report._id,
      isAdminComment: req.user.role === 'admin',
    });

    report.comments.push(comment._id);
    report.commentCount += 1;
    await report.save();

    await comment.populate('author', 'name avatar role');

    res.status(201).json({ success: true, comment });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/reports/:id/status (admin)
exports.updateStatus = async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;
    const validStatuses = ['Submitted', 'In Progress', 'Resolved', 'Rejected'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const update = { status };
    if (adminNotes !== undefined) update.adminNotes = adminNotes;
    if (status === 'Resolved') update.resolvedAt = new Date();

    const report = await Report.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    }).populate('author', 'name email avatar');

    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    res.json({ success: true, report });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/reports/:id
exports.deleteReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    const isOwner = report.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Comment.deleteMany({ report: report._id });
    await report.deleteOne();
    await User.findByIdAndUpdate(report.author, { $inc: { reportsCount: -1 } });

    res.json({ success: true, message: 'Report deleted' });
  } catch (error) {
    next(error);
  }
};
