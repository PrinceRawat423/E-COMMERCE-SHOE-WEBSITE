import React, { useState, useEffect } from 'react';
import { databases } from '../appwrite/appwriteConfig';
import '../css/addtocart.css';
import Navbar from './Nav';
import conf from '../conf/conf.js';
import { useSelector } from 'react-redux';
import { Query } from 'appwrite';

function AddToCart() {
  const [products, setProducts] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [wheelDiscount, setWheelDiscount] = useState(0);

  const userId = useSelector((state) => state.auth.userData);

  useEffect(() => {
    const loadSpinDiscount = () => {
      const storedDiscount = localStorage.getItem('spinDiscount');
      if (!storedDiscount) {
        setWheelDiscount(0);
        return;
      }

      try {
        const parsed = JSON.parse(storedDiscount);
        setWheelDiscount(Number(parsed.percentage) || 0);
      } catch (error) {
        setWheelDiscount(0);
      }
    };

    loadSpinDiscount();
    window.addEventListener('storage', loadSpinDiscount);

    return () => {
      window.removeEventListener('storage', loadSpinDiscount);
    };
  }, []);

  useEffect(() => {
    const getProducts = databases.listDocuments(
      conf.appwriteDatabaseId,
      conf.appwriteCollectionId,
      [Query.equal('userid', userId)]
    );
    getProducts.then(
      function (response) {
        const productsWithQuantity = response.documents.map((product) => ({ ...product, quantity: 1 }));
        setProducts(productsWithQuantity);
      },
      function (error) {
        console.log(error);
      }
    );
  }, [userId]);

  useEffect(() => {
    const calculatedSubtotal = products.reduce((total, product) => {
      const productPrice = parseFloat(String(product.price).replace(/[^0-9.]/g, ''));
      return total + (productPrice * product.quantity);
    }, 0);
    setSubtotal(calculatedSubtotal);
  }, [products]);

  const handleQuantityChange = (productId, newQuantity) => {
    const updatedProducts = products.map((product) => {
      if (product.$id === productId) {
        return { ...product, quantity: newQuantity };
      }
      return product;
    });
    setProducts(updatedProducts);
  };

  const deleteProduct = (id) => {
    const promise = databases.deleteDocument(conf.appwriteDatabaseId, conf.appwriteCollectionId, id);
    promise.then(
      function () {
        window.location.reload();
      },
      function (error) {
        console.log(error);
      }
    );
  };

  const discountAmount = subtotal * (wheelDiscount / 100);
  const finalTotal = subtotal - discountAmount;

  return (
    <>
      <Navbar />
      {products && <div id="cart-container">
        <div id="cart">
          <div className="top">
            <h1>Shopping Cart</h1>
            <h4>Price</h4>
          </div>
          {products.map((product) => (
            <div className="center" key={product.$id}>
              <div className="left">
                <img src={product.image} alt="productImage" />
              </div>
              <div className="middle">
                <h2 id="shoe-name">{product.name}</h2>
                <p>In stock</p>
                <h4>Size:&nbsp;<span id="size">{product.size}</span></h4>
                <h4>Colour:&nbsp;<span id="colour">{product.color}</span></h4>
                <div className="qty-delete">
                  <label htmlFor="qty">Qty:</label>
                  <select
                    name="myqty"
                    id="qty"
                    value={product.quantity}
                    onChange={(e) => handleQuantityChange(product.$id, parseInt(e.target.value, 10))}
                  >
                    {[...Array(10).keys()].map((value) => (
                      <option key={value} value={value + 1}>{value + 1}</option>
                    ))}
                  </select>
                  <button className="btn-delete" onClick={() => {
                    deleteProduct(product.$id);
                  }}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="right">
                <h4 id="offer">20% off</h4>
                <h4 id="deal">Limited time deal</h4>
                <h4 id="price">Rs.{product.price}</h4>
                <h4 id="mrp">M.R.P:&nbsp;<span id="mrp-price">Rs.{(0.2 * parseInt(product.price, 10)) + parseInt(product.price, 10)}</span></h4>
              </div>
            </div>
          ))}
          <div className="bottom">
            <h2>Subtotal (<span id="no_of_item">{products.length}</span>&nbsp;items):&nbsp;<span id="total">Rs.{subtotal.toFixed(2)}</span></h2>
            {wheelDiscount > 0 ? <h3 className="wheel-discount-line">Spin Wheel Discount ({wheelDiscount}%): -Rs.{discountAmount.toFixed(2)}</h3> : null}
            <h2 className="payable-line">Total Payable:&nbsp;<span id="total">Rs.{finalTotal.toFixed(2)}</span></h2>
          </div>
        </div>
      </div>}
    </>
  );
}

export default AddToCart;
