
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const productRoutes = require('./routes/products');
const authRoutes = require('./routes/auth');

const app = express();

mongoose.connect('mongodb://127.0.0.1:27017/productapp');

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

app.use(session({ secret: 'secret', resave: false, saveUninitialized: false }));
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(async (username, password, done) => {
  const user = await User.findOne({ username });
  if (!user) return done(null, false);
  const match = await bcrypt.compare(password, user.password);
  if (!match) return done(null, false);
  return done(null, user);
}));

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  const user = await User.findById(id);
  done(null, user);
});

app.use('/products', productRoutes);
app.use('/', authRoutes);

app.get('/', (req, res) => res.redirect('/products'));

app.listen(3000, () => console.log('Server running'));
