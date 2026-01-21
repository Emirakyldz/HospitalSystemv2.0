const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.userRole)) {
            return res.status(403).send({ message: "Require " + roles.join(" or ") + " Role!" });
        }
        next();
    };
};

module.exports = authorizeRoles;
