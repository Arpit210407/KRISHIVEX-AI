module.exports = (permission) => {

    return (req, res, next) => {

        if (req.user.adminLevel === "super") {
            return next();
        }

        if (
            !req.user.permissions ||
            !req.user.permissions[permission]
        ) {
            return res.status(403).json({
                success: false,
                message: "Permission denied."
            });
        }

        next();

    };

};