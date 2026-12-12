import api from "./axios";

export const bookEvent = async (eventId, bookingData) => {
  const response = await api.post(
    `/events/${eventId}/book`,
    bookingData
  );
  return response.data;
};

export const getMyBookings = async () => {
  const response = await api.get("/bookings/me");
  return response.data;
};

export const cancelBooking = async (bookingId) => {
  const response = await api.post(
    `/bookings/${bookingId}/cancel`
  );
  return response.data;
};