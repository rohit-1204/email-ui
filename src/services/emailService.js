import axiosInstance from "./axiosInstance"; // import the instance with interceptor

const fetchEmails = () => {
  return axiosInstance.get("/emails");
};

const deleteEmail = (id) => {
  return axiosInstance.delete(`/emails/${id}`);
};

const downloadAttachment = (id) => {
  return axiosInstance.get(`/emails/${id}/attachment`, {
    responseType: "blob",
  });
};

export default {
  fetchEmails,
  deleteEmail,
  downloadAttachment,
};
