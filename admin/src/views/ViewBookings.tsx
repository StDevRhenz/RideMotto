import React, { useState } from 'react';
import { getAllAppointments } from '../services/appointmentService';

const ViewBookings: React.FC = () => {

  const handleAllAppointments = async () => {
    try {
      const data = await getAllAppointments();
      console.log("all Info: ", data);
    } catch (err: any) {
      console
    }
  };

  return (
    <div>
      <h1>View Bookings - done</h1>
      <button type="button" onClick={handleAllAppointments}>click</button>
    </div>
  )
}

export default ViewBookings;