import { User } from '../models/user.model.js';

export const createUser = async (data) => {
  const user = new User(data);
  return await user.save();
};

export const getUsers = async () => {
  return await User.find();
};
