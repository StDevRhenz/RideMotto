import React, { useState } from 'react';
import { getAllServices } from '../services/service.Service';

const ViewServices: React.FC = () => {
  // const [ping, setPing] = useState('');

  const handleGetAllServices = async () => {
    try {
      const services = await getAllServices();
      console.log(services);
      // setPing(data.message); 
    } catch (err: any) {
      // setPing('Error: ' + err.message);
      console.error(err);
    }
  };
  return (
    <div>
      <h1>View Services - done</h1>
      <button type="button" onClick={handleGetAllServices}>click</button>
    </div>
  )
}

export default ViewServices;