import express from 'express';
import Complaint from '../models/Complaint.js';
import { protectOfficerRoute } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/complaints', protectOfficerRoute, async (req, res) => {
  const { severity, status, searchLocation } = req.query;
  let queryFilters = {};

  
  if (severity) {
    queryFilters['aiAnalysis.severity'] = severity;
  }

  
  if (status) {
    queryFilters['pwdAction.status'] = status;
  }

   
  if (searchLocation) {
    queryFilters['location.manualAddress'] = { $regex: searchLocation, $options: 'i' }; // 'i' makes it case-insensitive
  }

  
  const results = await Complaint.find(queryFilters).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: results.length,
    data: results
  });
});


router.patch('/complaints/:id/status', protectOfficerRoute, async (req, res) => {
  const { status, officerComment } = req.body;
  const complaintId = req.params.id;

  
  const validStatuses = ['Seen', 'Work in Progress', 'Done'];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status update option provided.' });
  }

  
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    return res.status(404).json({ success: false, message: 'Targeted complaint record not found inside database.' });
  }

  
  if (status) complaint.pwdAction.status = status;
  if (officerComment !== undefined) complaint.pwdAction.officerComment = officerComment;
  complaint.pwdAction.lastUpdatedBy = req.officer.username; 

  await complaint.save();

  
  const io = req.app.get('socketio');
  io.emit('statusUpdate', {
    complaintId: complaint._id,
    newStatus: complaint.pwdAction.status,
    officerComment: complaint.pwdAction.officerComment,
    message: ` PWD Update: Complaint status shifted to [${complaint.pwdAction.status}]`
  });

  console.log(`WebSocket Broadcast fired: Complaint [${complaintId}] updated to [${status}] by ${req.officer.username}`);

  res.status(200).json({
    success: true,
    message: 'Administrative record updated and broadcasted in real-time successfully!',
    data: complaint
  });
});

export default router;
