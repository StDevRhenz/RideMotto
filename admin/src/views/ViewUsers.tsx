import React, { useState } from 'react';
import { getAllUserAcc } from '../services/userService';

const ViewUsers: React.FC = () => {
  // const [ping, setPing] = useState('');

  const handlegetAllUserAcc = async () => {
    try {
      const accounts = await getAllUserAcc();
      console.log(accounts);
      // setPing(data.message); 
    } catch (err: any) {
      // setPing('Error: ' + err.message);
      console.error(err);
    }
  };

  return (
    <div>
      <h1>View Users Account - done</h1>
      <button type="button" onClick={handlegetAllUserAcc}>click</button>
    </div>
  );
};

export default ViewUsers;
