const passport = require('passport');
const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const User = require('../models/User');

// JWT options
const opts = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET || 'your_secret_key_here',
  passReqToCallback: true
};

/**
 * JWT Strategy - Extract and validate JWT token
 */
passport.use(
  new JwtStrategy(opts, async (req, jwt_payload, done) => {
    try {
      // Find user by ID from token payload
      const user = await User.findById(jwt_payload.id);
      
      if (!user) {
        return done(null, false, { message: 'User not found' });
      }

      // Check if account is active
      if (!user.isActive) {
        return done(null, false, { message: 'Account is deactivated' });
      }

      // Attach user to request
      req.user = user;
      return done(null, user);
    } catch (error) {
      console.error('Passport JWT error:', error);
      return done(error, false);
    }
  })
);

/**
 * Optional JWT Strategy - Doesn't fail if no token
 */
const optionalOpts = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET || 'your_secret_key_here',
  passReqToCallback: true
};

passport.use(
  'optional-jwt',
  new JwtStrategy(optionalOpts, async (req, jwt_payload, done) => {
    try {
      const user = await User.findById(jwt_payload.id);
      if (user && user.isActive) {
        req.user = user;
        return done(null, user);
      }
      return done(null, false);
    } catch (error) {
      // Don't fail auth, just continue as unauthenticated
      return done(null, false);
    }
  })
);

/**
 * Admin JWT Strategy - Only allows admin users
 */
const adminOpts = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET || 'your_secret_key_here',
  passReqToCallback: true
};

passport.use(
  'admin-jwt',
  new JwtStrategy(adminOpts, async (req, jwt_payload, done) => {
    try {
      const user = await User.findById(jwt_payload.id);
      
      if (!user) {
        return done(null, false, { message: 'User not found' });
      }

      if (!user.isActive) {
        return done(null, false, { message: 'Account is deactivated' });
      }

      // Check if user has admin role
      if (user.role !== 'admin') {
        return done(null, false, { message: 'Admin access required' });
      }

      req.user = user;
      return done(null, user);
    } catch (error) {
      console.error('Admin JWT error:', error);
      return done(error, false);
    }
  })
);

module.exports = passport;