import axios from 'axios';

export const getTicketsByBooking = (bookingId) =>
  axios.get(`/api/tickets/booking/${bookingId}`);
