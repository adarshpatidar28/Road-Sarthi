import express from 'express';
import jwt from 'jsonwebtoken';

const router = express.Router();

router.post('/officer-login', async (req, res) => {
  const { username, password } = req.body;

  
  const OFFICIAL_USERNAME = "adarsh_patidar_28";
  const OFFICIAL_PASSWORD = "Adarsh@123"; 

 
  if (username !== OFFICIAL_USERNAME || password !== OFFICIAL_PASSWORD) {
    return res.status(401).json({ 
      success: false, 
      message: 'Authentication Failure: Invalid Government Credentials Entered.' 
    });
  }

  console.log(` Successful secure administrative login access granted to user: ${username}`);

  
  const tokenPayload = {
    username: OFFICIAL_USERNAME,
    department: "Public Works Department (PWD)",
    role: "Officer" 
  };

  
  const sessionToken = jwt.sign(tokenPayload, process.env.JWT_SECRET, { expiresIn: '8h' });

  res.status(200).json({
    success: true,
    message: 'Authentication successful. Officer session initiated.',
    token: sessionToken, 
    role: "Officer"
  });
});

export default router;
