// Check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (req.session.user) {
    return next();
  }
  res.redirect('/auth/login');
};

// Check if user has specific role(s)
const hasRole = (...roles) => (req, res, next) => {
  if (!req.session.user) {
    return res.redirect('/auth/login');
  }
  
  if (roles.includes(req.session.user.role_slug)) {
    return next();
  }
  
  res.status(403).render('errors/403', { 
    title: 'Akses Ditolak',
    message: 'Anda tidak memiliki akses ke halaman ini.' 
  });
};

// Check if user owns the resource
const isOwner = (req, res, next) => {
  // This will be customized based on the route
  // For now, just check if authenticated
  if (req.session.user) {
    return next();
  }
  res.redirect('/auth/login');
};

module.exports = {
  isAuthenticated,
  hasRole,
  isOwner
};
