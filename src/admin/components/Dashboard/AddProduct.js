// import React, { useState } from 'react';
// import { Editor } from '@tinymce/tinymce-react';
// import axios from 'axios'; // Import axios
// import 'react-quill/dist/quill.snow.css';
// import { MathQuillEditor } from 'react-mathquill';
// // import './AddProduct.css'; // Import your custom styles if needed
// import classes from "./AddProduct.module.css"; //
// import $ from 'jquery';
// // Load wiris formula render script.
// const jsDemoImagesTransform = document.createElement('script');
// jsDemoImagesTransform.type = 'text/javascript';
// jsDemoImagesTransform.src = 'https://www.wiris.net/demo/plugins/app/WIRISplugins.js?viewer=image';
// document.head.appendChild(jsDemoImagesTransform);
// // This needs to be included before the '@wiris/mathtype-tinymce6' is loaded synchronously
// window.$ = $;
// window.tinymce = require('tinymce');  // Expose the TinyMCE to the window.
// // Load wiris plugin synchronously.
// require('@wiris/mathtype-tinymce6');

// const AddProduct = () => {
// const [productTitle, setProductTitle] = useState('');
// const [seoTitle, setSeoTitle] = useState('');
// const [seoKeyword, setSeoKeyword] = useState('');
// const [productMRP, setProductMRP] = useState('');
// const [productPrice, setProductPrice] = useState('');
// const [productDescription, setProductDescription] = useState('');
// const [productImage, setProductImage] = useState('');

//   const handleFormSubmit = async (e) => {
//     e.preventDefault();

//     try {
//       // Create a FormData object to send file data along with other fields
//       const formData = new FormData();
//       formData.append('productTitle', productTitle);
//       formData.append('seoTitle', seoTitle);
//       formData.append('seoKeyword', seoKeyword);
//       formData.append('productMRP', productMRP);
//       formData.append('productPrice', productPrice);
//       formData.append('productDescription', productDescription);
//       formData.append('productImage', productImage);

//       

//       // Make the API request to add the product
//       const response = await axios.post(process.env.REACT_APP_PINNACLE_BASE_URL + '/products/add', formData, {
//         headers: {
//           'Content-Type': 'multipart/form-data',
//         },
//       });

//       // Handle the response if needed
//       

//       // Reset form fields after successful submission
//       setProductTitle('');
//       setSeoTitle('');
//       setSeoKeyword('');
//       setProductMRP('');
//       setProductPrice('');
//       setProductDescription('');
//       setProductImage('');
//     } catch (error) {
//       // Handle error if API request fails
//       console.error('Error adding product:', error);
//     }
//   };

//   const handleProductImageChange = (e) => {
//     const file = e.target.files[0];
//     setProductImage(file);
//   };

//   /* const handleProductDescriptionChange = async (value) => {
//     setProductDescription(value);
//   }; */

//   const options = {
//     height: 500,
//     menubar: false,
//     // Add wiris plugin
//     external_plugins: {
//         'tiny_mce_wiris' : `${window.location.href}/node_modules/@wiris/mathtype-tinymce6/plugin.min.js`
//     },
//     plugins: [
//         'print preview paste importcss searchreplace autolink autosave save directionality code visualblocks visualchars fullscreen image link media template codesample table charmap hr pagebreak nonbreaking anchor toc insertdatetime advlist lists wordcount imagetools textpattern noneditable help charmap quickbars emoticons mediaembed pageembed'
//     ],
//     toolbar: [
//         'undo redo | bold italic underline strikethrough | fontselect fontsizeselect formatselect | alignleft aligncenter alignright alignjustify | outdent indent |  numlist bullist | forecolor backcolor removeformat | pagebreak | charmap emoticons | fullscreen  preview save print | insertfile image media template link anchor codesample | ltr rtl pageembed |' +
//         'tiny_mce_wiris_formulaEditor tiny_mce_wiris_formulaEditorChemistry '
//     ],
//     htmlAllowedTags:  ['.*'],
//     htmlAllowedAttrs: ['.*'],
//     extended_valid_elements: '*[.*]',
//   };

//   return (
//     <div>
//       <h1 className={classes.add_product}>Add Product</h1>
//       <form onSubmit={handleFormSubmit}>
//         <div className={classes.form_group}>
//           <label htmlFor="productTitle">Product Title</label>
//           <input className={classes.addproductinput}
//             type="text"
//             id="productTitle"
//             value={productTitle}
//             onChange={(e) => setProductTitle(e.target.value)}
//           />
//         </div>
//         <div className={classes.form_group}>
//           <label htmlFor="seoTitle">SEO Title</label>
//           <input className={classes.addproductinput}
//             type="text"
//             id="seoTitle"
//             value={seoTitle}
//             onChange={(e) => setSeoTitle(e.target.value)}
//           />
//         </div>
//         <div className={classes.form_group}>
//           <label htmlFor="seoKeyword">SEO Keyword</label>
//           <input className={classes.addproductinput}
//             type="text"
//             id="seoKeyword"
//             value={seoKeyword}
//             onChange={(e) => setSeoKeyword(e.target.value)}
//           />
//         </div>
//         <div className={classes.form_group}>
//           <label htmlFor="productMRP">Product MRP</label>
//           <input className={classes.addproductinput}
//             type="text"
//             id="productMRP"
//             value={productMRP}
//             onChange={(e) => setProductMRP(e.target.value)}
//           />
//         </div>
//         <div className={classes.form_group}>
//           <label htmlFor="productPrice">Product Price</label>
//           <input className={classes.addproductinput}
//             type="text"
//             id="productPrice"
//             value={productPrice}
//             onChange={(e) => setProductPrice(e.target.value)}
//           />
//         </div>
//         <div className={classes.form_group}>
//           <label htmlFor="productImage">Product Image</label>
//           <input className={classes.addproductinput}
//             type="file"
//             id="productImage"
//             accept="image/*"
//             onChange={handleProductImageChange}
//           />
//         </div>
//         <div className={classes.form_group}>
//           <label className="label" htmlFor="productDescription">
//             Product Description
//           </label>
//           <Editor apiKey='bw79rte0mpupp9r9oxqx66nm72honnyfntnfcu15w9h7e09h' className={classes.addproducttextarea}
//             initialValue={productDescription}
//             onEditorChange={setProductDescription}
//             init={options}
//           />
//         </div>
//         <div className={classes.add_product_btn}>
//         <button className={classes.add_product_component} type="submit">Add Product</button>
//         </div>
//       </form>
//     </div>
//   );
// };

// export default AddProduct;
