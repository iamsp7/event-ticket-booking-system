import api from "./axios";

export const getEvents = async () => {
  const response = await api.get("/events");
  return response.data;
};

export const searchEvents = async (params) => {
  const response = await api.get("/events/search", { params });
  return response.data;
};

export const createEvent = async (eventData) => {
  const response = await api.post("/events", eventData);
  return response.data;
};

export const updateEvent = async (eventId, eventData) => {
  const response = await api.put(`/events/${eventId}`, eventData);
  return response.data;
};

export const deleteEvent = async (eventId) => {
  const response = await api.delete(`/events/${eventId}`);
  return response.data;
};

export const addSeats = async (eventId, seatData) => {
  const response = await api.post(
    `/events/${eventId}/add-seats`,
    seatData
  );
  return response.data;
};