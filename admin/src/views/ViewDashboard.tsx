import React, { useState } from 'react';
// import { fetchPing } from '../services/userService';

//testing for scrollngani
const ViewDashboard: React.FC = () => {
  // const [ping, setPing] = useState('');

  // const handlePing = async () => {
  //   try {
  //     const data = await fetchPing();
  //     setPing(data.message); 
  //   } catch (err: any) {
  //     setPing('Error: ' + err.message);
  //   }
  // };

  return (
    <div style={{ height: '2000px', background: 'linear-gradient(#fff, #ccc)' }}>
      <h1>ViewDashboard</h1>
      <p>Scroll down to see the behavior...</p>
      {/* <button type="button" onClick={handlePing}>Ping</button> */}
      {/* <p>{ping}</p> */}
    </div>
  )
}

export default ViewDashboard;
