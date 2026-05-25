const users = [
  { id: 1, email: 'idan@gmail.com', password: 'password123' },
  { id: 2, email: 'ibrahim@gmail.com', password: 'securepass123' },
  { id: 3, email:  'openspace@gmail.com', password:'securepass123'},
  
];

function findUserByEmail(email) {
  return users.find(user => user.email === email);
}

module.exports = { findUserByEmail, users };