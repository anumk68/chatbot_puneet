import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

<<<<<<< HEAD
  //  Header missing
=======
  // ✅ Header missing
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
  if (!authHeader) {
    return res.status(401).json({ message: "Authorization header missing" });
  }

<<<<<<< HEAD
  //  Token format check: "Bearer token"
=======
  // ✅ Token format check: "Bearer token"
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({ message: "Invalid authorization format" });
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

<<<<<<< HEAD
    //  User info response me add
=======
    // ✅ User info response me add
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
    req.user = decoded; // { id, role, chatbot_id }

    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
