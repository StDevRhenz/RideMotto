import React, { useState } from 'react';
import { getAllProduct } from '../services/productService';

const ViewProducts: React.FC = () => {
  // const [ping, setPing] = useState('');

  const handlegetAllproducts = async () => {
    try {
      const products = await getAllProduct();
      console.log(products);
      // setPing(data.message); 
    } catch (err: any) {
      // setPing('Error: ' + err.message);
      console.error(err);
    }
  };
  return (
    <div>
      <h1>View Products - done</h1>
      <button type="button" onClick={handlegetAllproducts}>click</button>
    </div>
  )
}

export default ViewProducts;