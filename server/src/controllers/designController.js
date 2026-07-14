const Design = require('../models/Design');
const ImageService = require('../services/imageService');
const aiService = require('../services/geminiService');
const fs = require('fs').promises;

// ========================================
// DESIGN CRUD OPERATIONS
// ========================================

/**
 * @desc    Create a new design
 * @route   POST /api/designs
 * @access  Private
 */
exports.createDesign = async (req, res) => {
  try {
    const { title, isPublic } = req.body;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Please upload an image'
      });
    }

    // Construct image URL
    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    
    const design = await Design.create({
      title: title || 'Untitled Design',
      imageUrl: imageUrl,
      imagePublicId: req.file.filename,
      user: req.user.id,
      isPublic: isPublic || false
    });

    res.status(201).json({
      success: true,
      data: design
    });
  } catch (error) {
    console.error('Create design error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create design'
    });
  }
};

/**
 * @desc    Get all designs for the logged in user
 * @route   GET /api/designs
 * @access  Private
 */
exports.getAllDesigns = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = '-createdAt', search = '' } = req.query;
    
    const query = { user: req.user.id };
    
    // Add search filter if provided
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [designs, total] = await Promise.all([
      Design.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .select('_id title imageUrl createdAt annotations isPublic'),
      Design.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: designs.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: designs
    });
  } catch (error) {
    console.error('Get all designs error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch designs'
    });
  }
};

/**
 * @desc    Get public designs (anyone can view)
 * @route   GET /api/designs/public
 * @access  Public
 */
exports.getPublicDesigns = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const designs = await Design.find({ isPublic: true })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('user', 'name email avatar')
      .select('_id title imageUrl createdAt annotations isPublic user');

    const total = await Design.countDocuments({ isPublic: true });

    res.status(200).json({
      success: true,
      count: designs.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: designs
    });
  } catch (error) {
    console.error('Get public designs error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch public designs'
    });
  }
};

/**
 * @desc    Get single design
 * @route   GET /api/designs/:id
 * @access  Private
 */
exports.getDesign = async (req, res) => {
  try {
    const design = await Design.findOne({
      _id: req.params.id,
      user: req.user.id
    });
    
    if (!design) {
      return res.status(404).json({
        success: false,
        error: 'Design not found'
      });
    }

    res.status(200).json({
      success: true,
      data: design
    });
  } catch (error) {
    console.error('Get design error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch design'
    });
  }
};

/**
 * @desc    Update design
 * @route   PUT /api/designs/:id
 * @access  Private
 */
exports.updateDesign = async (req, res) => {
  try {
    const { title, isPublic } = req.body;
    
    const design = await Design.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!design) {
      return res.status(404).json({
        success: false,
        error: 'Design not found'
      });
    }

    // Update fields
    if (title !== undefined) design.title = title;
    if (isPublic !== undefined) design.isPublic = isPublic;

    await design.save();

    res.status(200).json({
      success: true,
      data: design
    });
  } catch (error) {
    console.error('Update design error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update design'
    });
  }
};

/**
 * @desc    Delete design
 * @route   DELETE /api/designs/:id
 * @access  Private
 */
exports.deleteDesign = async (req, res) => {
  try {
    const design = await Design.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!design) {
      return res.status(404).json({
        success: false,
        error: 'Design not found'
      });
    }

    // Delete image file
    try {
      await ImageService.deleteImage(`uploads/${design.imagePublicId}`);
    } catch (error) {
      console.error('Error deleting image:', error);
      // Continue even if image deletion fails
    }
    
    // Delete from database
    await design.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Design deleted successfully'
    });
  } catch (error) {
    console.error('Delete design error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete design'
    });
  }
};

/**
 * @desc    Export design as JSON
 * @route   GET /api/designs/:id/export
 * @access  Private
 */
exports.exportDesign = async (req, res) => {
  try {
    const design = await Design.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!design) {
      return res.status(404).json({
        success: false,
        error: 'Design not found'
      });
    }

    // Remove sensitive or unnecessary fields
    const exportData = {
      title: design.title,
      createdAt: design.createdAt,
      updatedAt: design.updatedAt,
      annotations: design.annotations.map(a => ({
        x: a.x,
        y: a.y,
        comment: a.comment,
        aiSuggestion: a.aiSuggestion,
        createdAt: a.createdAt
      })),
      totalAnnotations: design.annotations.length
    };

    res.status(200).json({
      success: true,
      data: exportData
    });
  } catch (error) {
    console.error('Export design error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to export design'
    });
  }
};

// ========================================
// ANNOTATION OPERATIONS
// ========================================

/**
 * @desc    Add annotation with AI suggestion
 * @route   POST /api/designs/:id/annotations
 * @access  Private
 */
exports.addAnnotation = async (req, res) => {
  try {
    const { id } = req.params;
    const { x, y, comment } = req.body;

    const design = await Design.findOne({
      _id: id,
      user: req.user.id
    });

    if (!design) {
      return res.status(404).json({
        success: false,
        error: 'Design not found'
      });
    }

    // Get the image path
    const imagePath = `uploads/${design.imagePublicId}`;
    
    // Crop the image at the clicked point
    let croppedImage = null;
    try {
      croppedImage = await ImageService.cropImageAtPoint(
        imagePath,
        x,
        y,
        300
      );
    } catch (error) {
      console.error('Image crop error:', error);
      // Continue without image if crop fails
    }

    // Get AI suggestion
    let aiSuggestion = '';
    if (croppedImage) {
      try {
        aiSuggestion = await aiService.analyzeDesign(croppedImage, comment);
      } catch (aiError) {
        console.error('AI Service Error:', aiError);
        aiSuggestion = '⚠️ AI suggestion unavailable at the moment';
      }
    } else {
      aiSuggestion = '⚠️ Could not analyze image';
    }

    // Create annotation
    const annotation = {
      x,
      y,
      comment,
      aiSuggestion
    };

    design.annotations.push(annotation);
    await design.save();

    const newAnnotation = design.annotations[design.annotations.length - 1];

    res.status(201).json({
      success: true,
      data: newAnnotation
    });
  } catch (error) {
    console.error('Add annotation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to add annotation'
    });
  }
};

/**
 * @desc    Get all annotations for a design
 * @route   GET /api/designs/:id/annotations
 * @access  Private
 */
exports.getAnnotations = async (req, res) => {
  try {
    const design = await Design.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!design) {
      return res.status(404).json({
        success: false,
        error: 'Design not found'
      });
    }

    res.status(200).json({
      success: true,
      count: design.annotations.length,
      data: design.annotations
    });
  } catch (error) {
    console.error('Get annotations error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch annotations'
    });
  }
};

/**
 * @desc    Get a single annotation
 * @route   GET /api/designs/:id/annotations/:annotationId
 * @access  Private
 */
exports.getAnnotation = async (req, res) => {
  try {
    const { id, annotationId } = req.params;

    const design = await Design.findOne({
      _id: id,
      user: req.user.id
    });

    if (!design) {
      return res.status(404).json({
        success: false,
        error: 'Design not found'
      });
    }

    const annotation = design.annotations.id(annotationId);
    if (!annotation) {
      return res.status(404).json({
        success: false,
        error: 'Annotation not found'
      });
    }

    res.status(200).json({
      success: true,
      data: annotation
    });
  } catch (error) {
    console.error('Get annotation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch annotation'
    });
  }
};

/**
 * @desc    Update annotation
 * @route   PUT /api/designs/:id/annotations/:annotationId
 * @access  Private
 */
exports.updateAnnotation = async (req, res) => {
  try {
    const { id, annotationId } = req.params;
    const { comment } = req.body;

    const design = await Design.findOne({
      _id: id,
      user: req.user.id
    });

    if (!design) {
      return res.status(404).json({
        success: false,
        error: 'Design not found'
      });
    }

    const annotation = design.annotations.id(annotationId);
    if (!annotation) {
      return res.status(404).json({
        success: false,
        error: 'Annotation not found'
      });
    }

    annotation.comment = comment;
    await design.save();

    res.status(200).json({
      success: true,
      data: annotation
    });
  } catch (error) {
    console.error('Update annotation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update annotation'
    });
  }
};

/**
 * @desc    Delete annotation
 * @route   DELETE /api/designs/:id/annotations/:annotationId
 * @access  Private
 */
exports.deleteAnnotation = async (req, res) => {
  try {
    const { id, annotationId } = req.params;

    const design = await Design.findOne({
      _id: id,
      user: req.user.id
    });

    if (!design) {
      return res.status(404).json({
        success: false,
        error: 'Design not found'
      });
    }

    const annotation = design.annotations.id(annotationId);
    if (!annotation) {
      return res.status(404).json({
        success: false,
        error: 'Annotation not found'
      });
    }

    annotation.deleteOne();
    await design.save();

    res.status(200).json({
      success: true,
      message: 'Annotation deleted successfully'
    });
  } catch (error) {
    console.error('Delete annotation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete annotation'
    });
  }
};

/**
 * @desc    Regenerate AI suggestion for an annotation
 * @route   POST /api/designs/:id/annotations/:annotationId/regenerate-ai
 * @access  Private
 */
exports.regenerateAISuggestion = async (req, res) => {
  try {
    const { id, annotationId } = req.params;

    const design = await Design.findOne({
      _id: id,
      user: req.user.id
    });

    if (!design) {
      return res.status(404).json({
        success: false,
        error: 'Design not found'
      });
    }

    const annotation = design.annotations.id(annotationId);
    if (!annotation) {
      return res.status(404).json({
        success: false,
        error: 'Annotation not found'
      });
    }

    // Get the image path
    const imagePath = `uploads/${design.imagePublicId}`;
    
    // Crop the image at the annotation point
    let croppedImage = null;
    try {
      croppedImage = await ImageService.cropImageAtPoint(
        imagePath,
        annotation.x,
        annotation.y,
        300
      );
    } catch (error) {
      console.error('Image crop error:', error);
      return res.status(400).json({
        success: false,
        error: 'Failed to crop image for analysis'
      });
    }

    // Get new AI suggestion
    let aiSuggestion = '';
    try {
      aiSuggestion = await aiService.analyzeDesign(croppedImage, annotation.comment);
    } catch (aiError) {
      console.error('AI Service Error:', aiError);
      aiSuggestion = '⚠️ AI suggestion unavailable at the moment';
    }

    annotation.aiSuggestion = aiSuggestion;
    await design.save();

    res.status(200).json({
      success: true,
      data: annotation
    });
  } catch (error) {
    console.error('Regenerate AI suggestion error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to regenerate AI suggestion'
    });
  }
};

// ========================================
// BULK OPERATIONS
// ========================================

/**
 * @desc    Bulk delete designs
 * @route   DELETE /api/designs/bulk/delete
 * @access  Private
 */
exports.bulkDeleteDesigns = async (req, res) => {
  try {
    const { ids } = req.body;

    // Find all designs owned by the user
    const designs = await Design.find({
      _id: { $in: ids },
      user: req.user.id
    });

    if (designs.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No designs found to delete'
      });
    }

    // Delete image files
    for (const design of designs) {
      try {
        await ImageService.deleteImage(`uploads/${design.imagePublicId}`);
      } catch (error) {
        console.error(`Error deleting image ${design.imagePublicId}:`, error);
      }
    }

    // Delete designs from database
    const result = await Design.deleteMany({
      _id: { $in: ids },
      user: req.user.id
    });

    res.status(200).json({
      success: true,
      message: `${result.deletedCount} design(s) deleted successfully`,
      count: result.deletedCount
    });
  } catch (error) {
    console.error('Bulk delete error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete designs'
    });
  }
};

/**
 * @desc    Bulk update public status
 * @route   PUT /api/designs/bulk/update-public
 * @access  Private
 */
exports.bulkUpdatePublicStatus = async (req, res) => {
  try {
    const { ids, isPublic } = req.body;

    const result = await Design.updateMany(
      {
        _id: { $in: ids },
        user: req.user.id
      },
      { isPublic }
    );

    res.status(200).json({
      success: true,
      message: `${result.modifiedCount} design(s) updated`,
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    console.error('Bulk update public status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update designs'
    });
  }
};

// ========================================
// STATISTICS OPERATIONS
// ========================================

/**
 * @desc    Get design statistics
 * @route   GET /api/designs/stats/overview
 * @access  Private
 */
exports.getDesignStats = async (req, res) => {
  try {
    const totalDesigns = await Design.countDocuments({ user: req.user.id });
    const publicDesigns = await Design.countDocuments({ user: req.user.id, isPublic: true });
    const privateDesigns = await Design.countDocuments({ user: req.user.id, isPublic: false });

    const totalAnnotations = await Design.aggregate([
      { $match: { user: req.user._id } },
      { $project: { annotationCount: { $size: '$annotations' } } },
      { $group: { _id: null, total: { $sum: '$annotationCount' } } }
    ]);

    const recentDesigns = await Design.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title createdAt annotations');

    res.status(200).json({
      success: true,
      data: {
        totalDesigns,
        publicDesigns,
        privateDesigns,
        totalAnnotations: totalAnnotations[0]?.total || 0,
        recentDesigns
      }
    });
  } catch (error) {
    console.error('Get design stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get statistics'
    });
  }
};

/**
 * @desc    Get annotation statistics
 * @route   GET /api/designs/stats/annotations
 * @access  Private
 */
exports.getAnnotationStats = async (req, res) => {
  try {
    const designs = await Design.find({ user: req.user.id });

    let totalAnnotations = 0;
    let annotationsWithAI = 0;
    let annotationsWithoutAI = 0;

    for (const design of designs) {
      totalAnnotations += design.annotations.length;
      for (const annotation of design.annotations) {
        if (annotation.aiSuggestion && annotation.aiSuggestion.length > 0) {
          annotationsWithAI++;
        } else {
          annotationsWithoutAI++;
        }
      }
    }

    res.status(200).json({
      success: true,
      data: {
        totalAnnotations,
        annotationsWithAI,
        annotationsWithoutAI,
        aiCoverage: totalAnnotations > 0 ? (annotationsWithAI / totalAnnotations) * 100 : 0
      }
    });
  } catch (error) {
    console.error('Get annotation stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get annotation statistics'
    });
  }
};