import axiosInstance from "./axiosInstance";

// Fetch all interviews
const getAll = async () => {
  return await axiosInstance.get("/interviews");
};

// Create new interview
const create = async (data) => {
  return await axiosInstance.post("/interviews", data);
};

// Update existing interview
const update = async (id, data) => {
  return await axiosInstance.put(`/interviews/${id}`, data);
};

// Delete interview
const remove = async (id) => {
  return await axiosInstance.delete(`/interviews/${id}`);
};

export default {
  getAll,
  create,
  update,
  remove,
};
