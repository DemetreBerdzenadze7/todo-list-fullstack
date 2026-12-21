const errorHandling = (err, _req, res, _next) => {
  if (err.code === 11000)
    return res.status(409).json({ message: "Email already exists!" });

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((error) => error.message);
    return res.status(400).json({ message: messages.join(", ") });
  }

  if (err.name === "CastError")
    return res.status(400).json({ message: "Invalid id!" });

  if (err.name === "JsonWebTokenError")
    return res
      .status(401)
      .json({ message: "Invalid token, please sign in again!" });

  if (err.name === "TokenExpiredError")
    return res
      .status(401)
      .json({ message: "Token expired, please sign in again!" });

  res.status(500).json({ message: "Something went wrong!" });
};

export default errorHandling;
