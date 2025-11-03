import bcrypt from "bcrypt";
export const hashPassword = async (password) => {
  // Logic to hash password
  return new Promise((resolve, reject) => {
    bcrypt.hash(password, 10, (err, hash) => {
      if (err) reject(err);
      resolve(hash);
    });
  });
};

export const comparePassword = async (password, hashedPassword) => {
  // Logic to compare password
  return new Promise((resolve, reject) => {
    bcrypt.compare(password, hashedPassword, (err, isMatch) => {
      if (err) reject(err);
      resolve(isMatch);
    });
  });
};
