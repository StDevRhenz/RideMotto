import React, { useState } from 'react';
import { fetchPing } from '../services/userService';

const ViewGPSTracking: React.FC = () => {
  const [ping, setPing] = useState('');

  const handlePing = async () => {
    try {
      const data = await fetchPing();
      setPing(data.message); 
    } catch (err: any) {
      setPing('Error: ' + err.message);
    }
  };
  return (
    <div>
      <h1>Ping Test</h1>
      <button type="button" onClick={handlePing}>Ping</button>
      <p>{ping}</p>
    </div>
  )
}

export default ViewGPSTracking;