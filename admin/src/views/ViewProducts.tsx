import React, { useState } from 'react';
import { getAllServices } from '../services/productServices';

const ViewProducts: React.FC = () => {
  // const [ping, setPing] = useState('');

  const handlegetAllproducts = async () => {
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
      <h1>View Products</h1>
      <button type="button" onClick={handlegetAllproducts}>click</button>
    </div>
  )
}

export default ViewProducts;