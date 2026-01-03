import React from "react";
import ReactDom from "react-dom";
import { RxCross1 } from "react-icons/rx";
import classes from "./Product_buy_initiate.module.css";
/**
 * This component renders a backdrop (overlay) that covers the screen when active.
 * Clicking on the backdrop triggers the `handleOverlayModelChange` function,
 * which can be used to close the overlay/modal.
 */
const Backdrop = ({ handleOverlayModelChange }) => {
  return (
    <div onClick={handleOverlayModelChange} className={classes.backdrop}/>
  );
};
  /**
 * ProductBuyOverlay Component
 * This component is responsible for displaying an overlay when a user initiates
 * a product purchase. It provides a UI layer that can be controlled using the
 * `handleOverlayModelChange` function.
 */
const ProductBuyOverlay = ({ handleOverlayModelChange }) => {
  <div> hello how are you </div>;
};

/**
 * ProductBuyInitiate Component
 *
 * This component is responsible for rendering a modal overlay for purchasing a product.
 * It uses React Portals to render the modal outside the main component tree for better
 * UI management.
 *
 * @param {Object} props - The component props.
 * @param {Function} props.handleOverlayModelChange - A function to handle closing or toggling the overlay modal.
 *
 * @returns {JSX.Element} - Returns the JSX structure for the product purchase overlay.
 */
const ProductBuyInitiate = ({ handleOverlayModelChange }) => {
  return (
    <>
      {ReactDom.createPortal(
        <Backdrop />,
        document.getElementById("backdrop-root")
      )}

      {ReactDom.createPortal(
        <ProductBuyOverlay
          handleOverlayModelChange={handleOverlayModelChange}
        />,
        document.getElementById("updateoverlay-productroot")
      )}
    </>
  );
};

export default ProductBuyInitiate;
