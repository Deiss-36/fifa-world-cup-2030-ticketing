import axios from 'axios';

export const getMyBookings = () => axios.get('/api/bookings/my-bookings');

export const createBooking = (payload) => axios.post('/api/bookings', payload);

export const createGuestBooking = (payload) => axios.post('/api/bookings/guest', payload);

export const cancelBooking = (id) => axios.put(`/api/bookings/${id}/cancel`);

export const resendTicket = (id) => axios.post(`/api/bookings/${id}/resend-ticket`);

export const downloadBookingPdf = (id) =>
  axios.get(`/api/bookings/${id}/pdf`, { responseType: 'blob' });
