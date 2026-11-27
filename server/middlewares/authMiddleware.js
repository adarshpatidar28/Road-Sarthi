import jwt from 'jsonwebtoken';

export const protectOfficerRoute = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      
      token = req.headers.authorization.split(' ')[1];

      
      const decodedPayload = jwt.verify(token, process.env.JWT_SECRET);

      
      if (decodedPayload.role !== 'Officer') {
        return res.status(403).json({ 
          success: false, 
          message: 'Access Denied: Government Clearance Required. Your role is unauthorized.' 
        });
      }

     
      req.officer = decodedPayload;
      
     
      return next();

    } catch (error) {
      console.error(' Token Verification Exception Caught:', error.message);
      return res.status(401).json({ success: false, message: 'Security Block: Transmission token has expired or is invalid.' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Security Block: Access token credential payload is entirely missing.' });
  }
};
