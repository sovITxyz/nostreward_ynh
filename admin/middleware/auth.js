/**
 * SSO authentication middleware.
 * YunoHost's nginx injects the Remote-User header for authenticated users.
 * The admin panel binds to 127.0.0.1, so this header can only come from nginx.
 */
export function requireAuth(req, res, next) {
  const user = req.headers["remote-user"];
  if (!user) {
    return res.status(403).render("forbidden");
  }
  req.user = user;
  res.locals.user = user;
  next();
}
