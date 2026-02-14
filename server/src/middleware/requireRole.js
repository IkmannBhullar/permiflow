//This middle helps check the role of the user logged in
//also blocks the access if the user does not have the required role

export function requireRole(allowedRoles) {
    return (req, res, next) => {
        const role = req.user?.role;

        if (!role) {
            return res.status(401).json({ error: "Unauthorized" });
        }

        if (!allowedRoles.includes(role)) {
            return res.status(403).json({ error: "Forbidden: Insufficient role" });
        }

        return next();
    };
}