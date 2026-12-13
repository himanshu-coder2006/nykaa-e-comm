const Review = require('../models/Review');

exports.getReviews = async (req, res, next) => {
  try {
    const filter = { product: req.params.productId };
    if (req.query.approved === 'true') filter.isApproved = true;
    const reviews = await Review.find(filter).populate('user', 'name').sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  } catch (err) { next(err); }
};

exports.createReview = async (req, res, next) => {
  try {
    const review = await Review.create({ ...req.body, user: req.user._id, product: req.params.productId });
    res.status(201).json({ success: true, data: review });
  } catch (err) { next(err); }
};

exports.updateReviewStatus = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    if (req.body.status !== undefined) {
      if (!['pending', 'approved', 'rejected'].includes(req.body.status)) {
        return res.status(400).json({ success: false, message: 'Invalid review status' });
      }
      review.status = req.body.status;
      review.isApproved = req.body.status === 'approved';
    } else if (req.body.isApproved !== undefined) {
      review.isApproved = Boolean(req.body.isApproved);
      review.status = review.isApproved ? 'approved' : 'pending';
    }
    if (req.body.reply !== undefined) {
      review.reply = String(req.body.reply || '').trim().slice(0, 2000);
      review.replyAt = review.reply ? new Date() : null;
      review.replyBy = req.admin?.name || '';
    }
    await review.save();
    res.json({ success: true, data: review });
  } catch (err) { next(err); }
};

exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) { next(err); }
};